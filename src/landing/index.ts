/**
 * Behaviour every landing design shares, and the only code outside
 * `src/content` a design may import. See `src/variants/README.md`.
 *
 * - `AppStoreLink` — the only way to the App Store. Sets the `/app` href (and
 *   `/app/<campaign>` once attribution is read), `data-cta="store"`, and reports
 *   `store_click` once per visit.
 * - `useAskOnScreen` (with `usePastHeroCta` as its fallback where there is no
 *   layout) + `headerCtaVisibility` — whether an in-page download ask is on
 *   screen, so the header's shows only when none is, and the three props that
 *   hide it.
 *
 * - `PhoneFrame` — a real iPhone bezel around a kit capture, the product loop or
 *   any markup; `MessagesThread` — an iMessage conversation to put in it;
 *   `Callout` — an arrow label naming something on its screen.
 * - `VoiceButton` — plays a coach's recorded line.
 *
 * The page view and the `#section` jump are not here for designs to call:
 * `LandingFrame` does both for every design. The hooks are exported for tests.
 *
 * The contract a design is tested against is `./contract` — test files only,
 * since it pulls in Testing Library and axe.
 */
export { AppStoreLink } from '../components/landing/AppStoreLink';
export { headerCtaVisibility, useAskOnScreen, usePastHeroCta, type HeaderCtaVisibility } from './headerCta';
export { useLandingPageView } from './useLandingPageView';
export { useSectionHashJump } from './useSectionHashJump';
export { Callout, type CalloutProps } from './Callout';
export { MessagesThread, type MessageLine, type MessagesThreadProps } from './MessagesThread';
export { PhoneFrame, type PhoneFrameProps } from './PhoneFrame';
export { VoiceButton, type VoiceButtonProps, type VoiceState } from './VoiceButton';
