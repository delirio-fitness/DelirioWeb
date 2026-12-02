
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

const firebaseKeys = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
  'measurementId',
] as const;

function localFirebaseConfig() {
  const secretPath = resolve(__dirname, 'secrets/firebase.js');
  if (!existsSync(secretPath)) return null;
  const source = readFileSync(secretPath, 'utf8');
  return Object.fromEntries(firebaseKeys.map((key) => {
    const value = source.match(new RegExp(`${key}\\s*:\\s*["']([^"']+)["']`))?.[1];
    if (!value && key !== 'measurementId') throw new Error(`secrets/firebase.js is missing ${key}.`);
    return [key, value];
  }));
}

/** `sticker` for `…/src/variants/sticker/Page.tsx`, the entry of a landing design. */
function designOf(file: string | null | undefined): string | undefined {
  return /(?:^|[\\/])src[\\/]variants[\\/]([^\\/]+)[\\/]Page\.tsx$/.exec(file ?? '')?.[1];
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const productionConfig = {
    apiKey: env.FIREBASE_API_KEY,
    authDomain: env.FIREBASE_AUTH_DOMAIN,
    projectId: env.FIREBASE_PROJECT_ID,
    storageBucket: env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID,
    appId: env.FIREBASE_APP_ID,
    measurementId: env.FIREBASE_MEASUREMENT_ID,
  };
  const firebaseConfig = mode === 'production' ? productionConfig : localFirebaseConfig() ?? productionConfig;

  return {
    plugins: [react()],
    define: {
      __FIREBASE_WEB_CONFIG__: JSON.stringify(firebaseConfig),
      __FIREBASE_APPCHECK_SITE_KEY__: JSON.stringify(env.FIREBASE_APPCHECK_SITE_KEY ?? ''),
    },
    resolve: {
      extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      target: 'esnext',
      outDir: 'build',
      // `build/.vite/manifest.json`: which JS and CSS each landing design's
      // chunk needs, so scripts/prerender.mjs can link them from that design's
      // own document. The prerender deletes it afterwards; it is never published.
      manifest: true,
      rollupOptions: {
        output: {
          // Each lazily loaded landing design (src/variants/<id>/Page.tsx) is
          // its own chunk; name it after the design so the build output says
          // which is which (`landing-sticker-<hash>.js`).
          chunkFileNames: (chunk) => {
            const design = designOf(chunk.facadeModuleId);
            return design ? `assets/landing-${design}-[hash].js` : 'assets/[name]-[hash].js';
          },
          assetFileNames: (asset) => {
            const design = designOf(asset.originalFileNames?.[0]);
            return design && asset.names?.some((name) => name.endsWith('.css'))
              ? `assets/landing-${design}-[hash][extname]`
              : 'assets/[name]-[hash][extname]';
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      open: true,
    },
  };
});
