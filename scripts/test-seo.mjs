import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const routes = [
  '/',
  '/support',
  '/terms-of-service',
  '/privacy-policy',
  '/data-deletion',
];

for (const route of routes) {
  const file = route === '/' ? resolve(root, 'build/index.html') : resolve(root, `build${route}/index.html`);
  const html = await readFile(file, 'utf8');
  if (!/<link rel="canonical" href="https:\/\/delirio\.fit\//.test(html)) throw new Error(`${route} has no canonical URL`);
  if (!/<meta name="robots" content="(?:index|noindex),follow">/.test(html)) throw new Error(`${route} has no robots directive`);
  if (!/<meta property="og:title"/.test(html)) throw new Error(`${route} has no Open Graph title`);
  if ((html.match(/rel="canonical"/g) ?? []).length !== 1) throw new Error(`${route} has more than one canonical URL`);
  if (html.includes('<div id="root"></div>')) throw new Error(`${route} was not pre-rendered`);
}

// The landing designs (src/variants): `/` is prerendered as the default design,
// carries the head script that hides it for a visit bound for another design,
// and loads none of the other designs' code or styles.
const home = await readFile(resolve(root, 'build/index.html'), 'utf8');
const defaultDesign = /<div id="root"><div data-landing-variant="([a-z]+)"/.exec(home)?.[1];
if (!defaultDesign) throw new Error('/ was not pre-rendered inside the landing frame');
if (!home.includes('data-landing-pending')) throw new Error('/ is missing the landing pending head script');
for (const route of routes.filter((path) => path !== '/')) {
  const html = await readFile(resolve(root, `build${route}/index.html`), 'utf8');
  if (html.includes('data-landing-pending')) throw new Error(`${route} carries the landing pending script`);
}
const designs = (await readdir(resolve(root, 'src/variants'), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory()).map((entry) => entry.name);
const otherDesigns = designs.filter((design) => design !== defaultDesign);
const assets = await readdir(resolve(root, 'build/assets'));
const initialLoad = [...home.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map((match) => match[1]);
for (const design of otherDesigns) {
  if (!assets.some((file) => file.startsWith(`landing-${design}-`) && file.endsWith('.js'))) {
    throw new Error(`the ${design} design is not its own chunk`);
  }
  for (const file of initialLoad) {
    if (file.includes(`landing-${design}-`)) throw new Error(`/ loads the ${design} design up front (${file})`);
    const body = await readFile(resolve(root, 'build', file), 'utf8');
    if (body.includes(`${design}-page`)) throw new Error(`${file}, loaded by /, contains the ${design} design`);
  }
}

// Every design also has a document of its own, which public/_redirects serves
// for `/?v=<id>`: that design prerendered, `/`'s SEO head (one canonical URL
// for all of them), the head script told which design it holds, and, for a
// non-default design, its own stylesheet and chunk linked and no other's.
const homeCanonical = /<link rel="canonical" href="([^"]+)">/.exec(home)?.[1];
const homeTitle = /<title>([^<]*)<\/title>/.exec(home)?.[1];
if (homeCanonical !== 'https://delirio.fit/') throw new Error(`/ has canonical ${homeCanonical}`);
if (!home.includes(`"doc":"${defaultDesign}"`)) throw new Error('/ head script does not name the default design as its document');
const redirects = await readFile(resolve(root, 'build/_redirects'), 'utf8');
const rewriteLines = [...redirects.matchAll(/^\/\s+v=(\S+)\s+(\S+)\s+(\S+)\s*$/gm)];
for (const [line, id, target, status] of rewriteLines) {
  if (!designs.includes(id)) throw new Error(`_redirects rewrites ?v=${id}, which is not a design: ${line}`);
  if (target !== `/landing/${id}.html` || status !== '200!') throw new Error(`_redirects rule for ?v=${id} should be "/  v=${id}  /landing/${id}.html  200!": ${line}`);
}
for (const design of designs) {
  if (!rewriteLines.some(([, id]) => id === design)) throw new Error(`_redirects has no rewrite for ?v=${design}`);
  const file = `build/landing/${design}.html`;
  const html = await readFile(resolve(root, file), 'utf8');
  const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map((match) => match[1]);
  if (canonicals.length !== 1 || canonicals[0] !== 'https://delirio.fit/') throw new Error(`${file} canonical is ${canonicals.join(', ')}, not https://delirio.fit/`);
  if (/<title>([^<]*)<\/title>/.exec(html)?.[1] !== homeTitle) throw new Error(`${file} does not carry /'s title`);
  if (!/<meta name="robots" content="index,follow">/.test(html)) throw new Error(`${file} has no index,follow robots directive`);
  if (!html.includes(`<div id="root"><div data-landing-variant="${design}" style="display:contents"><div class="${design}-page`)) {
    throw new Error(`${file} does not prerender the ${design} design`);
  }
  if (!html.includes(`"doc":"${design}"`)) throw new Error(`${file} head script does not name ${design} as its document`);
  const links = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map((match) => match[1]);
  for (const other of designs.filter((name) => name !== design)) {
    if (html.includes(`class="${other}-page`)) throw new Error(`${file} contains the ${other} design`);
    if (links.some((link) => link.includes(`landing-${other}-`))) throw new Error(`${file} loads the ${other} design's files`);
  }
  if (design !== defaultDesign) {
    if (!links.some((link) => link.startsWith(`assets/landing-${design}-`) && link.endsWith('.css'))) throw new Error(`${file} does not link the ${design} stylesheet`);
    if (!links.some((link) => link.startsWith(`assets/landing-${design}-`) && link.endsWith('.js'))) throw new Error(`${file} does not preload the ${design} chunk`);
  }
}
const published = await readdir(resolve(root, 'build'), { recursive: true });
const sources = await Promise.all(published.filter((file) => /\.(?:html|js|css)$/.test(file)).map((file) => readFile(resolve(root, 'build', file), 'utf8')));
const unused = assets.filter((file) => !/\.(?:js|css)$/.test(file) && !sources.some((source) => source.includes(file)));
if (unused.length) throw new Error(`build/assets ships files nothing uses: ${unused.join(', ')}`);
if (await readFile(resolve(root, 'build/.vite/manifest.json'), 'utf8').then(() => true, () => false)) throw new Error('the build manifest was published');

const robots = await readFile(resolve(root, 'build/robots.txt'), 'utf8');
const sitemap = await readFile(resolve(root, 'build/sitemap.xml'), 'utf8');
if (!robots.includes('Sitemap: https://delirio.fit/sitemap.xml')) throw new Error('robots.txt does not name the sitemap');
if (!sitemap.includes('https://delirio.fit/support/')) throw new Error('sitemap is missing an indexable support page');
if (sitemap.includes('terms-of-service') || sitemap.includes('/app') || sitemap.includes('/landing') || sitemap.includes('ai-fitness-coach')) throw new Error('sitemap contains a noindex or redirect page');

console.log(`SEO build checks passed for ${routes.length} rendered routes.`);
console.log(`Landing build checks passed: / prerenders ${defaultDesign}; ${otherDesigns.length ? `${otherDesigns.join(", ")} load on demand` : "it is the only design"}; every design has its own document at /landing/<id>.html, rewritten from /?v=<id>.`);
