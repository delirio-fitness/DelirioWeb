/**
 * The live Microsoft Clarity project ID for delirio.fit, committed here. It is
 * a public identifier, not a secret; Clarity needs no API key.
 *
 * `clarity.ts` resolves the ID it loads in this order:
 *   1. an ID passed to `initClarity('…')` (`main.tsx` passes none);
 *   2. `VITE_CLARITY_PROJECT_ID`, which it reads from `import.meta.env` itself;
 *   3. the constant below.
 *
 * With no override, this constant is what production and `npm run dev` both
 * use, so local sessions are recorded in the live project too. Because it is
 * committed, unsetting an environment variable does not turn Clarity off;
 * that needs a code change and a deploy. See `README.md` beside this file.
 */

export const CLARITY_PROJECT_ID = 'xzksvntg8c';

// Internal resolution (used by clarity.ts)
const rawId = (CLARITY_PROJECT_ID || '').trim();

/** The committed project ID, trimmed. `VITE_CLARITY_PROJECT_ID`, when set, wins over it in `clarity.ts`. */
export const EFFECTIVE_CLARITY_PROJECT_ID = rawId || '';

/** Whether a project ID is committed here. Clarity can still load from `VITE_CLARITY_PROJECT_ID` without one. */
export const HAS_CLARITY_PROJECT_ID = EFFECTIVE_CLARITY_PROJECT_ID.length > 0;
