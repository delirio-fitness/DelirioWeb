/**
 * Microsoft Clarity module. `main.tsx` calls `initClarity()` on every page.
 *
 * The live project ID is already committed in `config.ts`; nothing needs
 * pasting. How the ID is resolved, and that Clarity also loads under
 * `npm run dev`, is in `README.md` beside this file.
 */

export {
  initClarity,
  isClarityInitialized,
  getClarityProjectId,
  getClarity,
} from './clarity';

// Also re-export the config constants so it's obvious where the ID lives.
export { CLARITY_PROJECT_ID, HAS_CLARITY_PROJECT_ID } from './config';
