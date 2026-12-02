/* global module */
// IS_DEV keeps the conversion beacon on its console-log path, so no component
// test ever attempts a network call to report a conversion.
// Every `import.meta.env` read lives in config/runtime except Clarity's
// (src/modules/clarity/clarity.ts reads it directly, and is never loaded under
// Jest, which does not run main.tsx). So this is the only config module Jest
// replaces; config/product (the prices) runs for real.
module.exports = {
  IS_DEV: true,
  GA4_MEASUREMENT_ID_OVERRIDE: undefined,
  APP_STORE_URL_OVERRIDE: undefined,
};
