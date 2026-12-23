# Delirio Website

The marketing site for Delirio, an AI fitness coaching iOS app, at https://delirio.fit.

Run `npm i` to install the dependencies, then `npm run dev` to start the development server on
http://localhost:3000. `/` is the landing page.

Before a change ships, run `npm run typecheck`, `npm run lint` and `npm test`. `npm run build` creates
the deployable, prerendered build in `build/`; then `npm run test:seo` validates its documents, the
landing-design rewrites and the crawl files.

- [`CLAUDE.md`](./CLAUDE.md) — how the site works and the rules it keeps
- [`docs/deployment.md`](./docs/deployment.md) — Netlify, `/app`, and the release checklist
- [`docs/seo.md`](./docs/seo.md) — the SEO build and Search Console checklist
- [`src/variants/README.md`](./src/variants/README.md) — the rules every landing design follows
- [`docs/retired-designs.md`](./docs/retired-designs.md) — the designs that were tried, and how to bring one back
