import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_LANDING_VARIANT, LANDING_VARIANTS } from '../config/experiment';
import { DefaultLandingPage, landingPageFor, preloadLandingPage } from './registry';

const REACT_LAZY = Symbol.for('react.lazy');
const designDirectories = readdirSync(__dirname).filter((name) => statSync(join(__dirname, name)).isDirectory());

describe('landing design registry', () => {
  /**
   * Changing the default design is `DEFAULT_LANDING_VARIANT` in
   * src/config/experiment.ts. The registry's eager import has to follow it, or
   * the default would load lazily — unprerendered and unstyled on first paint —
   * while the old default stayed in the main bundle.
   */
  it('imports the default design eagerly', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const defaultModule = require(`./${DEFAULT_LANDING_VARIANT}/Page`) as { default: unknown };
    expect(DefaultLandingPage).toBe(defaultModule.default);
    expect(landingPageFor(DEFAULT_LANDING_VARIANT)).toBe(DefaultLandingPage);
  });

  it('loads every other design lazily, so the default page never downloads it', () => {
    for (const variant of LANDING_VARIANTS.filter((id) => id !== DEFAULT_LANDING_VARIANT)) {
      expect({ variant, lazy: (landingPageFor(variant) as unknown as { $$typeof: symbol }).$$typeof === REACT_LAZY })
        .toEqual({ variant, lazy: true });
    }
  });

  /**
   * `main.tsx` and the build's prerender fetch a design before rendering it, so
   * the first render has the component itself rather than a lazy one that
   * shows nothing until its chunk arrives.
   */
  it('hands back the component itself once a design is preloaded', async () => {
    const variant = LANDING_VARIANTS.find((id) => id !== DEFAULT_LANDING_VARIANT)!;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const designModule = require(`./${variant}/Page`) as { default: unknown };
    await preloadLandingPage(variant);
    expect(landingPageFor(variant)).toBe(designModule.default);
    await preloadLandingPage(DEFAULT_LANDING_VARIANT);
    expect(landingPageFor(DEFAULT_LANDING_VARIANT)).toBe(DefaultLandingPage);
  });

  it('has a directory for every design, and no directory that is not a design', () => {
    expect([...designDirectories].sort()).toEqual([...LANDING_VARIANTS].sort());
  });

  it.each([...LANDING_VARIANTS])('holds %s to the landing contract', (variant) => {
    const test = readFileSync(join(__dirname, variant, 'Page.test.tsx'), 'utf8');
    expect(test).toMatch(new RegExp(`describeLandingContract\\(\\s*'${variant}'`));
  });
});
