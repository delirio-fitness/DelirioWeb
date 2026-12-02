/**
 * The rules of `src/variants` (see README.md), checked against the source of
 * every design except `classic`, which predates them and is being deleted.
 *
 * - A design's CSS is scoped under its root class `.<id>-page`, every class and
 *   keyframe name it defines carries the `<id>-` prefix, and every font family
 *   it declares names the design — so two designs can never style each other
 *   and neither can leak into the legal pages. No `@import`, no remote `url()`:
 *   fonts and images are files in the design's own directory.
 * - A design imports copy from `src/content`, store links and shared behaviour
 *   from `src/landing`, static assets from anywhere in `src/`, and code from
 *   nowhere else outside its own directory.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { LANDING_VARIANTS } from '../config/experiment';

const SRC = resolve(__dirname, '..');
const EXEMPT = new Set(['classic']);
const DESIGNS = LANDING_VARIANTS.filter((id) => !EXEMPT.has(id));

const ASSET_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg', '.mp4', '.webm', '.woff', '.woff2', '.ttf', '.otf']);
const PACKAGES = new Set(['react', 'react-router-dom', 'lucide-react']);
const TEST_PACKAGES = new Set(['@testing-library/react', '@testing-library/user-event', 'jest-axe']);

function files(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

function withoutComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

/**
 * Splits a stylesheet into the preludes in front of each `{`, labelled with the
 * at-rule they sit inside. Enough of a parser for selectors and at-rules; it
 * does not need declarations.
 */
function cssBlocks(css: string): { prelude: string; parent: string | null }[] {
  const blocks: { prelude: string; parent: string | null }[] = [];
  const stack: (string | null)[] = [];
  let buffer = '';
  for (const character of withoutComments(css)) {
    if (character === '{') {
      const prelude = buffer.trim();
      blocks.push({ prelude, parent: stack.find((entry) => entry !== null) ?? null });
      stack.unshift(prelude.startsWith('@') ? prelude : null);
      buffer = '';
    } else if (character === '}') {
      stack.shift();
      buffer = '';
    } else if (character === ';') {
      buffer = '';
    } else {
      buffer += character;
    }
  }
  return blocks;
}

function cssProblems(id: string, css: string): string[] {
  const root = `.${id}-page`;
  const prefix = `${id}-`;
  const problems: string[] = [];
  const text = withoutComments(css);

  if (/@import\b/.test(text)) problems.push('uses @import');
  for (const match of text.matchAll(/url\(\s*['"]?([^'")]+)/g)) {
    if (/^(?:[a-z]+:)?\/\//i.test(match[1])) problems.push(`loads a remote url(): ${match[1]}`);
  }
  for (const match of text.matchAll(/@font-face\s*{([^}]*)}/g)) {
    const family = /font-family\s*:\s*['"]?([^;'"]+)/.exec(match[1])?.[1] ?? '';
    if (!family.toLowerCase().includes(id)) problems.push(`@font-face family "${family}" does not name the design`);
  }

  for (const { prelude, parent } of cssBlocks(css)) {
    if (prelude.startsWith('@')) {
      const keyframes = /^@(?:-webkit-)?keyframes\s+(\S+)/.exec(prelude);
      if (keyframes && !keyframes[1].startsWith(prefix)) problems.push(`keyframes "${keyframes[1]}" lacks the ${prefix} prefix`);
      continue;
    }
    if (parent && /^@(?:-webkit-)?keyframes|^@font-face/.test(parent)) continue;
    for (const selector of prelude.split(',').map((part) => part.trim()).filter(Boolean)) {
      if (selector !== root && !selector.startsWith(`${root} `) && !selector.startsWith(`${root}:`)
        && !selector.startsWith(`${root}[`) && !selector.startsWith(`${root}.`) && !selector.startsWith(`${root}>`)) {
        problems.push(`selector "${selector}" is not scoped under ${root}`);
      }
      for (const className of selector.match(/\.[A-Za-z_][\w-]*/g) ?? []) {
        if (!className.slice(1).startsWith(prefix)) problems.push(`class "${className}" in "${selector}" lacks the ${prefix} prefix`);
      }
    }
  }
  return problems;
}

function importSpecifiers(source: string): string[] {
  const patterns = [
    /\bimport\s+(?:type\s+)?(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g,
    /\bexport\s+(?:type\s+)?[^'";]*?\s+from\s+['"]([^'"]+)['"]/g,
    /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g,
    /\brequire\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  return patterns.flatMap((pattern) => Array.from(source.matchAll(pattern), (match) => match[1]));
}

function importProblems(id: string, file: string, source = readFileSync(file, 'utf8')): string[] {
  const designRoot = join(SRC, 'variants', id);
  const isTest = /\.test\.tsx?$/.test(file);
  const problems: string[] = [];

  if (/apps\.apple\.com|itms-apps:/i.test(source)) problems.push('names the App Store URL; link to the store only through AppStoreLink');
  for (const match of source.matchAll(/\bhttps?:\/\/[^\s'"`)]+/g)) {
    if (!match[0].startsWith('http://www.w3.org/')) problems.push(`names a remote URL (${match[0]}); load nothing from a third party, and take outbound links from src/content`);
  }

  for (const specifier of importSpecifiers(source)) {
    if (!specifier.startsWith('.')) {
      const pkg = specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0];
      if (!PACKAGES.has(pkg) && !(isTest && TEST_PACKAGES.has(pkg))) problems.push(`imports the package "${specifier}"`);
      continue;
    }
    const target = resolve(dirname(file), specifier);
    const fromSrc = relative(SRC, target).split(sep).join('/');
    if (target === designRoot || target.startsWith(designRoot + sep)) continue;
    if (fromSrc.startsWith('variants/')) {
      problems.push(`imports another design: "${specifier}"`);
      continue;
    }
    if (ASSET_EXTENSIONS.has(extname(target).toLowerCase())) continue;
    if (fromSrc === 'content' || fromSrc.startsWith('content/')) continue;
    if (fromSrc === 'landing') continue;
    // The asset kit's manifest: every coach figure, head, app capture and the
    // product loop, already web-sized and pinned in `.delirio-assets.lock`.
    if (fromSrc === 'assets/kit') continue;
    if (isTest && fromSrc === 'landing/contract') continue;
    problems.push(`imports "${specifier}" (${fromSrc}); a design imports only from src/content, src/landing, src/assets/kit, and its own directory`);
  }
  return problems;
}

describe('src/variants rules', () => {
  it('applies to at least one design', () => {
    expect(DESIGNS.length).toBeGreaterThan(0);
  });

  describe.each(DESIGNS)('%s', (id) => {
    const designFiles = files(join(SRC, 'variants', id));

    it('has a Page.tsx with a default export', () => {
      expect(readFileSync(join(SRC, 'variants', id, 'Page.tsx'), 'utf8')).toMatch(/export\s+default\s+function\b/);
    });

    it('scopes every stylesheet under its root class and prefix', () => {
      const stylesheets = designFiles.filter((file) => file.endsWith('.css'));
      const problems = stylesheets.flatMap((file) => cssProblems(id, readFileSync(file, 'utf8')).map((problem) => `${relative(SRC, file)}: ${problem}`));
      expect(problems).toEqual([]);
    });

    it('imports only from src/content, src/landing, static assets and its own directory', () => {
      const sources = designFiles.filter((file) => /\.(tsx?|jsx?)$/.test(file));
      const problems = sources.flatMap((file) => importProblems(id, file).map((problem) => `${relative(SRC, file)}: ${problem}`));
      expect(problems).toEqual([]);
    });
  });

  /** The checks have to be able to fail; each of these must be caught. */
  describe('the checks themselves', () => {
    it.each([
      ['an unscoped selector', '.hero { color: red }', /not scoped/],
      ['a global element selector', 'body { margin: 0 }', /not scoped/],
      ['an unprefixed class under the root', '.sticker-page .hero { color: red }', /lacks the sticker- prefix/],
      ['another design’s root', '.screen-page { color: red }', /not scoped/],
      ['an unprefixed keyframes name', '@keyframes fade { from { opacity: 0 } }', /keyframes "fade"/],
      ['an unscoped rule inside @media', '@media (max-width: 760px) { .d3-page { color: red } }', /not scoped/],
      ['@import', '@import url("x.css");', /@import/],
      ['a remote font', '@font-face { font-family: "Sticker Sans"; src: url(https://fonts.gstatic.com/x.woff2) }', /remote url/],
      ['a font family that does not name the design', '@font-face { font-family: "Inter"; src: url(./inter.woff2) }', /does not name/],
    ])('catches %s', (_label, css, problem) => {
      expect(cssProblems('sticker', css).join('\n')).toMatch(problem);
    });

    const page = join(SRC, 'variants', 'sticker', 'Page.tsx');
    it.each([
      ['the price constants', "import { FOUNDING_MONTHLY_PRICE_USD } from '../../config/product';", /config\/product/],
      ['AppStoreLink by its own path', "import { AppStoreLink } from '../../components/landing/AppStoreLink';", /components\/landing\/AppStoreLink/],
      ['the conversion service', "import { recordQualifiedAction } from '../../services/conversionEvents';", /services\/conversionEvents/],
      ['another design', "import Other from '../screen/Page';", /another design/],
      ['the classic page’s sections', "export { HeroFocus } from '../../components/landing/HeroFocus';", /HeroFocus/],
      ['an unlisted package', "import gsap from 'gsap';", /package "gsap"/],
      ['the contract outside a test', "import { describeLandingContract } from '../../landing/contract';", /landing\/contract/],
      ['the Apple URL', "const url = 'https://apps.apple.com/app/id1';", /App Store URL/],
      ['a font CDN', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter" />', /remote URL/],
    ])('catches importing %s', (_label, source, problem) => {
      expect(importProblems('sticker', page, source).join('\n')).toMatch(problem);
    });

    it('accepts the allowed imports', () => {
      expect(importProblems('sticker', page, [
        "import { Link } from 'react-router-dom';",
        "import { pricing } from '../../content';",
        "import { AppStoreLink, usePastHeroCta } from '../../landing';",
        "import { reedStanding, srcSet } from '../../assets/kit';",
        "import hero from '../../images/appScreenshots/workoutPlan.png';",
        "import { Hero } from './Hero';",
        "import './sticker.css';",
        '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" />',
      ].join('\n'))).toEqual([]);
    });

    it('accepts a scoped stylesheet', () => {
      expect(cssProblems('sticker', `
        @font-face { font-family: "Sticker Sans"; src: url("./fonts/sticker-sans.woff2") format("woff2"); }
        @keyframes sticker-pop { 0% { transform: scale(0.9) } 100% { transform: none } }
        .sticker-page { --sticker-violet: #6b4cff; }
        .sticker-page .sticker-hero, .sticker-page > header { animation: sticker-pop 1s; }
        .sticker-page[data-x] a:hover { color: var(--sticker-violet); }
        @media (max-width: 760px) { .sticker-page .sticker-hero { padding: 16px } }
      `)).toEqual([]);
    });
  });
});
