/**
 * Behaviour every landing design shares, and the only code outside
 * `src/content` a design may import. See `src/variants/README.md`.
 *
 * - `AppStoreLink` — the only way to the App Store. Sets the `/app` href (and
 *   `/app/<campaign>` once attribution is read), `data-cta="store"`, and reports
 *   `store_click` once per visit.
 * - `usePastHeroCta` + `headerCtaVisibility` — the header download link's
 *   hide-until-the-hero's-is-gone state, and the three props that hide it.
 *
 * The page view and the `#section` jump are not here for designs to call:
 * `LandingFrame` does both for every design. The hooks are exported for tests.
 *
 * The contract a design is tested against is `./contract` — test files only,
 * since it pulls in Testing Library and axe.
 */
export { AppStoreLink } from '../components/landing/AppStoreLink';
export { headerCtaVisibility, usePastHeroCta, type HeaderCtaVisibility } from './headerCta';
export { useLandingPageView } from './useLandingPageView';
export { useSectionHashJump } from './useSectionHashJump';
