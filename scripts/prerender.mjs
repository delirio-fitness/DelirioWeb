import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const clientBuild = resolve(root, 'build');
const serverBuild = resolve(root, 'build-ssr');
const manifestFile = resolve(clientBuild, '.vite/manifest.json');
const routes = [
  '/',
  '/support',
  '/terms-of-service',
  '/privacy-policy',
  '/data-deletion',
];

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}

function meta(name, content, property = false) {
  return `<meta ${property ? 'property' : 'name'}="${name}" content="${escapeHtml(content)}">`;
}

function headFor(seo) {
  const schema = seo.schema.map((item) => `<script type="application/ld+json">${JSON.stringify(item).replace(/</g, '\\u003c')}</script>`).join('\n      ');
  return [
    `<title>${escapeHtml(seo.title)}</title>`,
    meta('description', seo.description),
    meta('robots', seo.robots),
    `<link rel="canonical" href="${seo.canonical}">`,
    meta('og:title', seo.title, true),
    meta('og:description', seo.description, true),
    meta('og:type', 'website', true),
    meta('og:url', seo.canonical, true),
    meta('og:image', seo.image, true),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', seo.title),
    meta('twitter:description', seo.description),
    meta('twitter:image', seo.image),
    schema,
  ].join('\n      ');
}

const template = await readFile(resolve(clientBuild, 'index.html'), 'utf8');
const manifest = JSON.parse(await readFile(manifestFile, 'utf8'));
const {
  renderRoute,
  landingPendingHeadMarkup,
  preloadLandingPage,
  LANDING_VARIANTS,
  DEFAULT_LANDING_VARIANT,
} = await import(pathToFileURL(resolve(serverBuild, 'entry-server.js')).href);

/** Files `index.html` already loads: the main entry, its CSS and its static imports. */
function entryFiles() {
  const files = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    if (!chunk || files.has(chunk.file)) return;
    files.add(chunk.file);
    for (const css of chunk.css ?? []) files.add(css);
    for (const imported of chunk.imports ?? []) visit(imported);
  };
  visit('index.html');
  return files;
}

/**
 * The `<link>`s a non-default design's document needs in its head: the
 * design's stylesheet (without it the prerendered page would paint unstyled),
 * and modulepreloads for its chunk and the chunks it imports, so they download
 * alongside the main bundle instead of after it.
 */
function designLinks(variant) {
  const loaded = entryFiles();
  const css = new Set();
  const js = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    if (!chunk || loaded.has(chunk.file) || js.has(chunk.file)) return;
    js.add(chunk.file);
    for (const file of chunk.css ?? []) if (!loaded.has(file)) css.add(file);
    for (const imported of chunk.imports ?? []) visit(imported);
  };
  const key = `src/variants/${variant}/Page.tsx`;
  if (variant !== DEFAULT_LANDING_VARIANT && !manifest[key]) throw new Error(`no chunk in the build manifest for ${key}`);
  visit(key);
  return [
    ...[...css].map((file) => `<link rel="stylesheet" crossorigin href="/${file}">`),
    ...[...js].map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`),
  ];
}

function documentFor(route, { search = '', landingVariant } = {}) {
  const { appHtml, seo } = renderRoute(route, search);
  // A landing document carries the head script that hides it for a visit
  // assigned another design, and, for a non-default design, that design's CSS
  // and chunks.
  const landingHead = landingVariant
    ? ['', ...designLinks(landingVariant), landingPendingHeadMarkup(landingVariant)].join('\n      ')
    : '';
  const withoutDefaultSeo = template
    .replace(/<title>[\s\S]*?<\/title>\s*/g, '')
    .replace(/<meta\s+(?:name|property)="(?:description|robots|twitter:[^"]+|og:[^"]+)"[^>]*>\s*/g, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/g, '');
  return withoutDefaultSeo
    .replace('</head>', `      ${headFor(seo)}${landingHead}\n    </head>`)
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
}

async function write(path, html) {
  await mkdir(resolve(path, '..'), { recursive: true });
  await writeFile(path, html);
}

for (const route of routes) {
  // `/` is the default landing design.
  const html = documentFor(route, route === '/' ? { landingVariant: DEFAULT_LANDING_VARIANT } : {});
  await write(route === '/' ? resolve(clientBuild, 'index.html') : resolve(clientBuild, route.slice(1), 'index.html'), html);
}

// Every design, the default included, also gets a document of its own at
// `/landing/<id>.html`, which `public/_redirects` serves for `/?v=<id>`. So a
// visit sent to a design receives that design's markup, and the browser's
// preload scanner fetches its images rather than the default page's. The SEO
// head is `/`'s, canonical included, so search engines see one page. Listing
// the default too keeps `_redirects` unchanged when the default moves.
for (const variant of LANDING_VARIANTS) {
  await preloadLandingPage(variant);
  const html = documentFor('/', { search: `?v=${variant}`, landingVariant: variant });
  if (!html.includes(`<div id="root"><div data-landing-variant="${variant}"`)) {
    throw new Error(`the ${variant} document did not prerender the ${variant} design`);
  }
  await write(resolve(clientBuild, 'landing', `${variant}.html`), html);
}

// Vite writes out every image the asset kit's manifest imports, used or not.
// Only what a document, script or stylesheet names is published.
const published = await readdir(clientBuild, { recursive: true });
const sources = await Promise.all(published.filter((file) => /\.(?:html|js|css)$/.test(file)).map((file) => readFile(resolve(clientBuild, file), 'utf8')));
const unused = (await readdir(resolve(clientBuild, 'assets')))
  .filter((file) => !/\.(?:js|css)$/.test(file) && !sources.some((source) => source.includes(file)));
await Promise.all(unused.map((file) => rm(resolve(clientBuild, 'assets', file))));
console.log(`Prerendered ${routes.length} routes and ${LANDING_VARIANTS.length} landing design(s); left out ${unused.length} unused assets.`);

await rm(serverBuild, { recursive: true, force: true });
await rm(resolve(clientBuild, '.vite'), { recursive: true, force: true });
