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

  /**
   * A design that is not the default is lazy, so the default page never
   * downloads it, until `main.tsx` or the build's prerender has fetched it:
   * then the first render gets the component itself rather than a lazy one that
   * shows nothing until its chunk arrives. There is one design, so it stands in
   * for an opt-in one here: the registry is loaded with another id as default.
   */
  it('loads a design that is not the default lazily, and hands back the component itself once preloaded', async () => {
    const [variant] = LANDING_VARIANTS;
    await jest.isolateModulesAsync(async () => {
      jest.doMock('../config/experiment', () => ({
        ...jest.requireActual<object>('../config/experiment'),
        DEFAULT_LANDING_VARIANT: 'other',
      }));
      const registry = await import('./registry');
      const design = await import(`./${variant}/Page`) as { default: unknown };
      expect((registry.landingPageFor(variant) as unknown as { $$typeof: symbol }).$$typeof).toBe(REACT_LAZY);
      await registry.preloadLandingPage(variant);
      expect(registry.landingPageFor(variant)).toBe(design.default);
    });
    jest.dontMock('../config/experiment');
  });

  it('has nothing to preload for the default', async () => {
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
