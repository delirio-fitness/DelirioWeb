import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import { absoluteUrl, getSeoDefinition } from './config/seo';

// For the landing documents: which designs exist and which is `/`, the head
// script that hides a prerendered design a visit is not assigned to, and the
// preload that lets a lazily loaded design render here. See `config/experiment`
// and `scripts/prerender.mjs`.
export { DEFAULT_LANDING_VARIANT, LANDING_VARIANTS, landingPendingHeadMarkup } from './config/experiment';
export { preloadLandingPage } from './variants/registry';

/**
 * Prerenders one route. `search` is the query string the router sees, which is
 * how a landing design other than the default is rendered: `('/', '?v=screen')`,
 * after `preloadLandingPage('screen')`. The SEO head is always the path's own,
 * so every landing document carries `/`'s title and canonical URL.
 */
export function renderRoute(pathname: string, search = '') {
  const seo = getSeoDefinition(pathname);
  return {
    appHtml: renderToStaticMarkup(
      <StaticRouter location={`${pathname}${search}`}>
        <AppRoutes />
      </StaticRouter>,
    ),
    seo: {
      ...seo,
      canonical: absoluteUrl(seo.canonicalPath),
      image: absoluteUrl(seo.imagePath),
    },
  };
}
