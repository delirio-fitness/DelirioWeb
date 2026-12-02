# Microsoft Clarity module

Loads Microsoft Clarity (session replay and heatmaps) on delirio.fit. Clarity needs no API key or
subscription, only a public project ID, and this site's ID is already set.

## What the code does

- `src/main.tsx` calls `initClarity()` once, before React renders, on every page.
- `initClarity()` resolves a project ID, injects `https://www.clarity.ms/tag/<id>` into `<head>`, and
  installs a queueing `window.clarity` stub so calls made before the script arrives are not lost. It
  only runs in a browser and is idempotent for the same ID.
- The project ID is resolved in this order:
  1. an ID passed to `initClarity('…')` (`main.tsx` passes none);
  2. `VITE_CLARITY_PROJECT_ID`, read directly from `import.meta.env` in `clarity.ts`;
  3. `CLARITY_PROJECT_ID` in `config.ts`, which is committed and set to the live project
     (`xzksvntg8c`).

  `CLAUDE.md` records `VITE_CLARITY_PROJECT_ID` as unset in the Netlify build, so production uses the
  committed ID.
- **It loads under `npm run dev` too**, with the same committed project ID, so local sessions are
  recorded in the production Clarity project unless `VITE_CLARITY_PROJECT_ID` points elsewhere.
  (Google Analytics, initialised beside it in `main.tsx`, also loads in dev whenever the gitignored
  local Firebase config supplies a `measurementId`; see `CLAUDE.md`.)
- Because the ID is committed, unsetting an environment variable does **not** turn Clarity off. That
  takes a code change and a deploy.

Nothing in the module itself sends events. `src/services/organicMeasurement.ts` calls
`window.clarity` directly: it sets one coarse `acquisition_channel` tag per session (and
`organic_search_engine` for organic-search visits), and fires `organic_search_app_store_handoff` once
per visit when an organic-search visitor chooses an App Store link. It never sends Clarity the URL,
campaign values or referrer.

## Exports

```ts
import { initClarity, isClarityInitialized, getClarityProjectId, getClarity } from '@/modules/clarity';
```

`index.ts` also re-exports `CLARITY_PROJECT_ID` and `HAS_CLARITY_PROJECT_ID` from `config.ts`.

## Privacy

Clarity is third-party code with full DOM access, so the site's rules about it live in `CLAUDE.md`
("Microsoft Clarity runs here"). In short: the site has no form, text box or choice control, so there
is nothing a visitor typed or chose for replay to capture; anything added that asks a question needs
`data-clarity-mask="True"` on its subtree root and a test pinning it; and the privacy policy's
"Analytics on this website" paragraph describes this recording and must stay true. Recording
retention and masking settings are configured in the Clarity dashboard, under Microsoft's terms.
