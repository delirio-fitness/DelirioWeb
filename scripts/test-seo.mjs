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

const robots = await readFile(resolve(root, 'build/robots.txt'), 'utf8');
const sitemap = await readFile(resolve(root, 'build/sitemap.xml'), 'utf8');
if (!robots.includes('Sitemap: https://delirio.fit/sitemap.xml')) throw new Error('robots.txt does not name the sitemap');
if (!sitemap.includes('https://delirio.fit/support/')) throw new Error('sitemap is missing an indexable support page');
if (sitemap.includes('terms-of-service') || sitemap.includes('/app') || sitemap.includes('ai-fitness-coach')) throw new Error('sitemap contains a noindex or redirect page');

console.log(`SEO build checks passed for ${routes.length} rendered routes.`);
console.log(`Landing build checks passed: / prerenders ${defaultDesign}; ${otherDesigns.join(', ')} load on demand.`);
