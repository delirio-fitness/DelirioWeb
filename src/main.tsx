
  import { createRoot } from "react-dom/client";
  import App from "./App.tsx";
  import { DEFAULT_LANDING_VARIANT, resolveLandingVariant } from "./config/experiment";
  import { preloadLandingPage } from "./variants/registry";
  import { initAdTracking } from "./services/conversionEvents";
  import { tagAcquisitionChannel } from "./services/organicMeasurement";
  import { initClarity } from "./modules/clarity";
  import { initGoogleAnalytics } from "./modules/googleAnalytics";
  import "./index.css";
  import "./styles/base.css";

  // Before render: the campaign has to be captured off the landing URL while it
  // is still the landing URL.
  initAdTracking();

  // ═══════════════════════════════════════════════════════════════════════════
  // MICROSOFT CLARITY INITIALIZATION
  // ═══════════════════════════════════════════════════════════════════════════
  //
  // NO API KEY REQUIRED. NO SUBSCRIPTION REQUIRED.
  // Clarity is 100% free. It only needs a free public "Project ID".
  //
  // THE CLEAREST PLACE TO PUT THE ID:
  //    src/modules/clarity/config.ts
  //
  //   Look for:
  //     export const CLARITY_PROJECT_ID = '';
  //
  //   Paste your Project ID there.
  //
  // Alternative: set VITE_CLARITY_PROJECT_ID in .env.local or hosting dashboard.
  //
  initClarity();
  initGoogleAnalytics();
  tagAcquisitionChannel();

  // `/` may be assigned a design other than the default (`?v=`, or one the tab
  // remembers). Its chunk is fetched before the first render, so the page the
  // browser has already painted (that design's own prerendered document, when
  // Netlify served it) stays up until its replacement is ready, rather than
  // React committing a blank Suspense fallback over it. A chunk that fails to
  // load renders anyway: `Landing` then falls back to the default design.
  const root = createRoot(document.getElementById("root")!);
  const landingVariant = window.location.pathname === "/" ? resolveLandingVariant() : DEFAULT_LANDING_VARIANT;
  preloadLandingPage(landingVariant)
    .catch(() => undefined)
    .finally(() => root.render(<App />));
  
