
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

  // Analytics, on every page and in every environment, `npm run dev` included.
  //
  // Clarity loads with the live project ID committed in
  // src/modules/clarity/config.ts (unless VITE_CLARITY_PROJECT_ID overrides it),
  // so local sessions are recorded in the production project too.
  //
  // GA4 loads wherever the build has a measurement ID: VITE_GA4_MEASUREMENT_ID,
  // or the Firebase web config's measurementId that vite.config.ts defines. In
  // dev that config comes from the gitignored secrets/firebase.js when it
  // exists, so GA4 loads locally whenever that file supplies a measurementId.
  //
  // tagAcquisitionChannel labels the Clarity session with a coarse channel.
  // See CLAUDE.md, "Ad conversion tracking".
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
  
