/**
 * Layout audit: opens each landing design at many sizes in a real browser and
 * fails on what a visitor would call broken.
 *
 *   npm run test:layout                                    every design, on a dev server it starts itself
 *   npm run test:layout -- --variants sticker,other        some designs
 *   npm run test:layout -- --base http://localhost:3000    a server that is already running
 *   npm run test:layout -- --sizes 390x844,900x1200        some sizes
 *   npm run test:layout -- --shots .playwright-cli/audit   also save a full-page screenshot of each
 *
 * What fails:
 *   scroll    the page scrolls sideways
 *   covered   text or a download link under something else at every scroll position (painted pixels
 *             only: an image counts where it is opaque, a box where it has a background)
 *   clipped   text, a link or coach art past the left or right edge of the viewport, or text cut
 *             off by a container
 *   tap       a control whose hit area is under 44x44 (links inside a sentence are exempt)
 *   hero-ask  the hero's download link is not wholly in the first viewport (viewports 360px tall and up)
 *   one-ask   a scroll position showing more than one download link, or a stretch of over 60px with none
 *   error     an uncaught exception
 *
 * Opt-outs, for things done on purpose; put them on the smallest element that needs them:
 *   data-layout-overlap-ok   on the thing on top, or on the text beneath: this overlap is meant
 *   data-layout-bleed-ok     on art or decorative text that is meant to run off the edge
 *
 * Runs with reduced motion, so every scroll-triggered reveal is in its final state. Reports the page's
 * height in screens per size. It does not judge looks: open the screenshots.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SIZES = [
  '320x568', '360x640', '375x667', '390x844', '430x932', '480x800', '540x720', '600x960', '700x900',
  '768x1024', '820x1180', '900x1200', '1024x768', '1024x1366', '1180x820', '1280x600', '1280x800',
  '1440x900', '1728x1117', '1920x1080', '2560x1440',
  // Phones on their side.
  '667x375', '844x390', '932x430',
];
const PARALLEL = 8;
const THIRD_PARTY = /clarity\.ms|googletagmanager|google-analytics|functions\/conversion/;

const { values: options } = parseArgs({
  options: {
    base: { type: 'string' },
    variants: { type: 'string' },
    sizes: { type: 'string', default: SIZES.join(',') },
    shots: { type: 'string' },
  },
});

function designs() {
  const source = readFileSync(join(ROOT, 'src/config/experiment.ts'), 'utf8');
  const list = /LANDING_VARIANTS\s*=\s*\[([^\]]*)\]/.exec(source)?.[1] ?? '';
  return Array.from(list.matchAll(/['"]([^'"]+)['"]/g), (match) => match[1]);
}

/** Playwright's own browser, or a headless shell of another version when that build is missing. */
async function launch() {
  try {
    return await chromium.launch();
  } catch (error) {
    const cache = join(homedir(), 'Library/Caches/ms-playwright');
    const shells = existsSync(cache) ? readdirSync(cache).filter((name) => name.startsWith('chromium_headless_shell-')).sort().reverse() : [];
    for (const shell of shells) {
      const executablePath = join(cache, shell, 'chrome-headless-shell-mac-arm64/chrome-headless-shell');
      if (existsSync(executablePath)) return chromium.launch({ executablePath });
    }
    throw error;
  }
}

async function startServer() {
  const { createServer } = await import('vite');
  const server = await createServer({ root: ROOT, logLevel: 'error', server: { port: 4310, open: false, host: 'localhost' } });
  await server.listen();
  return { base: server.resolvedUrls.local[0].replace(/\/$/, ''), close: () => server.close() };
}

/** Runs in the page. Returns { height, problems: [rule, message][] }. */
async function audit() {
  const W = document.documentElement.clientWidth;
  const H = window.innerHeight;
  const problems = new Map();
  const fail = (rule, message) => problems.set(`${rule} ${message}`, [rule, message]);
  const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));

  // Hit testing skips `pointer-events: none`, which is what decorative art usually has.
  const style = document.createElement('style');
  style.textContent = '*, *::before, *::after { pointer-events: auto !important; }';
  document.head.append(style);
  for (const image of document.images) image.loading = 'eager';
  await document.fonts.ready;
  await Promise.race([
    Promise.all(Array.from(document.images, (image) => image.decode().catch(() => {}))),
    new Promise((done) => setTimeout(done, 8000)),
  ]);

  const describe = (element) => {
    const name = element.classList?.[0] ? `.${element.classList[0]}` : element.tagName.toLowerCase();
    const words = (element.getAttribute('alt') || element.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 36);
    return words ? `${name} "${words}"` : name;
  };
  const visible = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true });
  const screenReaderOnly = (element) => {
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      const css = getComputedStyle(node);
      if (css.position !== 'absolute' && css.position !== 'fixed') continue;
      const box = node.getBoundingClientRect();
      if ((box.width <= 2 && box.height <= 2) || css.clipPath === 'inset(50%)' || css.clip === 'rect(0px, 0px, 0px, 0px)') return true;
    }
    return false;
  };

  // ---- what is painted at a point

  const pictures = new Map();
  /** The image's alpha, on a small canvas; null if it cannot be read (then it counts as opaque). */
  const alphaOf = (image) => {
    const key = image.currentSrc || image.src;
    if (!pictures.has(key)) {
      let map = null;
      try {
        const scale = Math.min(1, 500 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
        let left = canvas.width;
        let right = 0;
        for (let i = 3, p = 0; i < data.length; i += 4, p += 1) {
          if (data[i] < 200) continue;
          left = Math.min(left, p % canvas.width);
          right = Math.max(right, (p % canvas.width) + 1);
        }
        map = { width: canvas.width, height: canvas.height, data, left: left / canvas.width, right: right / canvas.width };
      } catch { /* cross-origin */ }
      pictures.set(key, map);
    }
    return pictures.get(key);
  };
  const imagePaints = (image, x, y) => {
    if (!image.naturalWidth) return false;
    const map = alphaOf(image);
    if (!map) return true;
    const box = image.getBoundingClientRect();
    let u = (x - box.left) / box.width;
    let v = (y - box.top) / box.height;
    const fit = getComputedStyle(image).objectFit;
    if (fit === 'contain' || fit === 'cover') {
      const pick = fit === 'contain' ? Math.min : Math.max;
      const scale = pick(box.width / image.naturalWidth, box.height / image.naturalHeight);
      u = (u - 0.5) * (box.width / (image.naturalWidth * scale)) + 0.5;
      v = (v - 0.5) * (box.height / (image.naturalHeight * scale)) + 0.5;
    }
    if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
    return map.data[(Math.floor(v * map.height) * map.width + Math.floor(u * map.width)) * 4 + 3] > 90;
  };
  const solid = (css) => css.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0(\.[01]\d*)?\))$/.test(css.backgroundColor);
  const boxPaints = (element) => solid(getComputedStyle(element))
    || ['::before', '::after'].some((pseudo) => {
      const css = getComputedStyle(element, pseudo);
      return css.content !== 'none' && css.content !== 'normal' && solid(css);
    });
  const textRects = (node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return Array.from(range.getClientRects()).filter((rect) => rect.width > 1 && rect.height > 1);
  };
  const inside = (rect, x, y) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  const paints = (element, x, y) => {
    if (!visible(element)) return false;
    const tag = element.tagName.toLowerCase();
    if (tag === 'img') return imagePaints(element, x, y);
    if (tag === 'video' || tag === 'canvas') return !(tag === 'video' && element.readyState < 2);
    if (tag === 'svg') return false; // Its painted shapes are hits of their own.
    if (element instanceof SVGElement) return true;
    if (boxPaints(element)) return true;
    return Array.from(element.childNodes).some((node) => node.nodeType === 3 && node.data.trim()
      && textRects(node).some((rect) => inside(rect, x, y)));
  };
  /** The painted element above `target` at a point; 'cut' if `target` is not there at all; or null. */
  const above = (target, x, y) => {
    for (const element of document.elementsFromPoint(x, y)) {
      if (element === target || target.contains(element) || element.contains(target)) return null;
      if (element.closest('[data-layout-overlap-ok]')) continue;
      if (paints(element, x, y)) return element;
    }
    return 'cut';
  };
  const grid = (rect, columns, rows) => {
    const points = [];
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        points.push([rect.left + (rect.width * (column + 0.5)) / columns, rect.top + (rect.height * (row + 0.5)) / rows]);
      }
    }
    return points;
  };

  // ---- what to look at

  const root = document.querySelector('main').closest('[class$="-page"], [class*="-page "]') ?? document.body;
  const texts = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement;
    if (!node.data.trim() || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(element.tagName)) continue;
    if (element.closest('[data-cta]') || element.closest('[data-layout-overlap-ok]')) continue;
    if (!visible(element) || screenReaderOnly(element)) continue;
    texts.push({ node, element });
  }
  const asks = Array.from(document.querySelectorAll('[data-cta]'));
  const controls = Array.from(root.querySelectorAll('a[href], button, summary, [role="button"]'));
  const inSentence = (element) => getComputedStyle(element).display === 'inline'
    && Array.from(element.parentElement.childNodes).some((node) => node !== element && node.textContent.trim().length > 2);

  // ---- the whole page, once

  window.scrollTo({ top: 0, left: 80, behavior: 'instant' });
  if (document.documentElement.scrollWidth > W || window.scrollX > 0) {
    const wide = Array.from(root.querySelectorAll('*')).find((element) => element.getBoundingClientRect().right > W + 1);
    fail('scroll', `the page is ${document.documentElement.scrollWidth}px wide in a ${W}px viewport${wide ? `, from ${describe(wide)}` : ''}`);
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  await frame();

  const inScroller = (element) => {
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(node).overflowX) && node.scrollWidth > node.clientWidth) return true;
    }
    return false;
  };
  const pastEdge = (left, right) => (left < -2 ? `${Math.round(-left)}px past the left edge` : right > W + 2 ? `${Math.round(right - W)}px past the right edge` : '');
  for (const { node, element } of texts) {
    if (element.closest('[data-layout-bleed-ok]') || inScroller(element)) continue;
    for (const rect of textRects(node)) {
      const past = pastEdge(rect.left, rect.right);
      if (past) fail('clipped', `${describe(element)} runs ${past}`);
    }
  }
  for (const ask of asks) {
    const rect = ask.getBoundingClientRect();
    const past = pastEdge(rect.left, rect.right);
    if (past) fail('clipped', `download link ${describe(ask)} runs ${past}`);
  }
  for (const label of root.querySelectorAll('.callout')) {
    const rect = label.getBoundingClientRect();
    const past = pastEdge(rect.left, rect.right);
    if (past) fail('clipped', `label ${describe(label)} runs ${past}`);
  }
  for (const image of root.querySelectorAll('img')) {
    const file = (image.currentSrc || image.src).split('/').pop();
    if (!/^(reed|iris)-/.test(file) || !visible(image) || image.closest('[data-layout-bleed-ok]') || inScroller(image)) continue;
    const rect = image.getBoundingClientRect();
    const map = alphaOf(image);
    const past = pastEdge(rect.left + rect.width * (map?.left ?? 0), rect.left + rect.width * (map?.right ?? 1));
    if (past) fail('clipped', `coach art ${file.replace(/[-.].{8}\.webp$|\.webp$/, '')} runs ${past}`);
  }

  const heroAsk = asks.find((ask) => ask.closest('main'));
  if (!heroAsk) fail('hero-ask', 'there is no download link in <main>');
  else if (H >= 360) {
    const rect = heroAsk.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > H) fail('hero-ask', `the hero's download link spans ${Math.round(rect.top)}–${Math.round(rect.bottom)} of a ${H}px viewport`);
  }

  // ---- down the page

  const height = document.documentElement.scrollHeight;
  const end = Math.max(0, height - H);
  const stops = new Set([0, end]);
  for (let y = 0; y < end; y += Math.max(60, H * 0.6)) stops.add(Math.round(y));
  // Closely around where an in-page link enters or leaves, which is where the header's takes over.
  for (const ask of asks.filter((link) => link.closest('main'))) {
    const rect = ask.getBoundingClientRect();
    for (const edge of [rect.bottom, rect.top - H]) {
      for (let y = edge - 90; y <= edge + 30; y += 20) if (y > 0 && y < end) stops.add(Math.round(y));
    }
  }

  const seen = new Map();
  /** Whether this box has been seen uncovered yet; once is enough, since a sticky header covers everything in passing. */
  const look = (key, label, target, rect, columns, rows) => {
    if (seen.get(key)?.clear) return true;
    if (rect.top < 0 || rect.bottom > H || rect.right < 0 || rect.left > W) return false;
    const state = seen.get(key) ?? { label, clear: false, by: null };
    seen.set(key, state);
    const hits = grid(rect, columns, rows).filter(([x, y]) => x > 0 && x < W && y > 0 && y < H)
      .map(([x, y]) => above(target, x, y)).filter(Boolean);
    if (hits.length < 2) state.clear = true;
    // The first thing found on top is the culprit; later stops may only add the header.
    else state.by ??= hits.find((hit) => hit !== 'cut') ?? 'cut';
    return state.clear;
  };
  const showing = (ask) => {
    const rect = ask.getBoundingClientRect();
    const top = Math.max(rect.top, 0);
    const bottom = Math.min(rect.bottom, H);
    if (bottom - top < 1 || !visible(ask)) return false;
    const part = { left: rect.left, top, width: rect.width, height: bottom - top };
    return grid(part, 5, 3).some(([x, y]) => {
      const hit = document.elementFromPoint(x, y);
      return hit && ask.contains(hit);
    });
  };

  const tapped = new Set();
  const done = new Set();
  const counts = [];
  const settle = async (y) => {
    window.scrollTo({ top: y, behavior: 'instant' });
    await frame();
    let count = asks.filter(showing).length;
    // The header reacts to a scroll event through React; give a jump time to land before calling it wrong.
    for (let tries = 0; count !== 1 && tries < 5; tries += 1) {
      await frame();
      count = asks.filter(showing).length;
    }
    return count;
  };
  for (const y of Array.from(stops).sort((a, b) => a - b)) {
    const count = await settle(y);
    counts.push([y, count]);

    texts.forEach(({ node, element }, index) => {
      if (done.has(index)) return;
      const box = element.getBoundingClientRect();
      if (box.bottom < 0 || box.top > H) return;
      const lines = textRects(node).map((rect, line) => look(`${index}:${line}`, describe(element), element, rect, 7, 2));
      if (lines.every(Boolean) || inScroller(element)) done.add(index);
    });
    asks.forEach((ask, index) => {
      if (visible(ask)) look(`ask:${index}`, `download link ${describe(ask)}`, ask, ask.getBoundingClientRect(), 5, 3);
    });

    for (const control of controls) {
      if (tapped.has(control) || !visible(control)) continue;
      let rect = control.getBoundingClientRect();
      if (rect.height < 43.5 || rect.width < 43.5) {
        // It may be growing into place; measure it at rest.
        await Promise.allSettled(control.getAnimations().map((animation) => animation.finished));
        rect = control.getBoundingClientRect();
      }
      const x = rect.left + rect.width / 2;
      const middle = rect.top + rect.height / 2;
      if (rect.width < 2 || x < 0 || x > W || middle < 24 || middle > H - 24) continue;
      tapped.add(control);
      if ((rect.width >= 43.5 && rect.height >= 43.5) || inSentence(control) || screenReaderOnly(control)) continue;
      // Smaller than 44 on paper; a pseudo-element may still extend what can be tapped.
      const reach = [[21, 0], [-21, 0], [0, 21], [0, -21]].every(([dx, dy]) => document.elementsFromPoint(x + dx, middle + dy)
        .some((element) => control.contains(element)));
      if (!reach) fail('tap', `${describe(control)} is ${Math.round(rect.width)}x${Math.round(rect.height)}`);
    }
  }
  const wrong = new Map();
  counts.forEach(([y, count], index) => {
    if (count === 1) return;
    if (count === 0) {
      // A link sliding behind a floating header shows only above the bar for its last few pixels.
      let from = index;
      let to = index;
      while (counts[from]?.[1] === 0) from -= 1;
      while (counts[to]?.[1] === 0) to += 1;
      if ((counts[to]?.[0] ?? height) - (counts[from]?.[0] ?? -height) <= 60) return;
    }
    const message = count ? `${count} download links on screen at once` : 'no download link on screen';
    wrong.set(message, [...(wrong.get(message) ?? []), y]);
  });
  for (const [message, at] of wrong) fail('one-ask', `${message} (scrolled ${at.slice(0, 4).join(', ')}${at.length > 4 ? '…' : ''})`);
  for (const { label, clear, by } of seen.values()) {
    if (clear) continue;
    if (by === 'cut') fail('clipped', `${label} is cut off by its container`);
    else fail('covered', `${label} is under ${describe(by)}`);
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  style.remove();

  return { height, problems: Array.from(problems.values()) };
}

async function check(browser, base, variant, size) {
  const [width, height] = size.split('x').map(Number);
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  try {
    await context.route(THIRD_PARTY, (route) => route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(['error', error.message.split('\n')[0]]));
    await page.goto(`${base}/?v=${variant}`, { waitUntil: 'load' });
    await page.waitForSelector(`.${variant}-page main`, { timeout: 20000 });
    const result = await page.evaluate(audit);
    if (options.shots) {
      mkdirSync(options.shots, { recursive: true });
      await page.screenshot({ path: join(options.shots, `${variant}-${size}.png`), fullPage: true });
    }
    return { screens: result.height / height, problems: [...errors, ...result.problems] };
  } catch (error) {
    return { screens: NaN, problems: [['error', error.message.split('\n')[0]]] };
  } finally {
    await context.close();
  }
}

const started = Date.now();
const variants = options.variants?.split(',') ?? designs();
const sizes = options.sizes.split(',');
const server = options.base ? { base: options.base.replace(/\/$/, ''), close: async () => {} } : await startServer();
const browser = await launch();
let failures = 0;
try {
  // The dev server compiles on first request; do that once, not in every tab.
  await check(browser, server.base, variants[0], sizes[0]);

  const jobs = variants.flatMap((variant) => sizes.map((size) => ({ variant, size })));
  const results = new Map();
  const queue = [...jobs];
  await Promise.all(Array.from({ length: PARALLEL }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      results.set(job, await check(browser, server.base, job.variant, job.size));
    }
  }));

  for (const variant of variants) {
    console.log(`\n${variant}`);
    for (const job of jobs.filter((entry) => entry.variant === variant)) {
      const { screens, problems } = results.get(job);
      failures += problems.length ? 1 : 0;
      console.log(`  ${problems.length ? '✗' : '✓'} ${job.size.padEnd(10)} ${screens.toFixed(1).padStart(5)} screens${problems.length ? `   ${problems.length} problem${problems.length > 1 ? 's' : ''}` : ''}`);
      for (const [rule, message] of problems) console.log(`        ${rule.padEnd(9)} ${message}`);
    }
  }
  console.log(`\n${jobs.length - failures} of ${jobs.length} passed in ${((Date.now() - started) / 1000).toFixed(0)}s`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failures ? 1 : 0);
