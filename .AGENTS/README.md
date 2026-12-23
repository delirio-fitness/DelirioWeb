# DelirioWeb specialist agents

This directory defines focused agents for frontend product work. Each agent owns a distinct design discipline while collaborating on shared components and user journeys.

## Product constitution

DelirioWeb is the mobile-first marketing site for Delirio, an AI fitness-coaching iOS app. It explains the product and hands visitors to the App Store; it runs no coaching demo and asks visitors nothing (see `CLAUDE.md` at the repository root, which is loaded into every session and is the authority on how the site works). The product differentiator is an ongoing coach relationship in the app: Reed or Iris builds and adapts the plan, coaches each workout by voice, comments on form from short camera clips when the camera is on, and keeps in touch between sessions in the app chat, by notification and in-app calls, and on iMessage for Delirio Plus members.

Delirio is GLP-1-first. Its initial product and acquisition decisions prioritize people using, maintaining, tapering, or coming off GLP-1 medication who want sustainable strength, capability, structure, and continuity. Time-constrained professional women are the lead persona within that market. Non-GLP-1 users remain welcome, but broad fitness appeal must not dilute the primary audience into generic positioning.

The compact product, audience, language, conversion, trust, UI, and UX beliefs live in [`delirio-product-beliefs.md`](./delirio-product-beliefs.md). The complete consolidated research and content model lives in [`docs/GLP1_CONTENT_MOMENTUM_STRATEGY.md`](../docs/GLP1_CONTENT_MOMENTUM_STRATEGY.md). Both specialist agents must read them before product-facing work. They supersede stale implementation facts in this README when they conflict.

The website must make that relationship tangible and trustworthy, and make downloading the app easy. It is not a generic fitness-template site and must not become a feature dump.

These product pillars hold, although their layout and presentation may evolve. Pillars 1, 2 and 7 were rewritten on 2026-12-01: the July 2026 versions described an in-browser coach picker, a live voice session and the "Shape What’s Next" questionnaire, all of which the owner has since removed from the site.

1. **Coach introduction:** Reed and Iris and their distinct coaching personalities. The site introduces both; visitors choose one in the app during setup, and the app has no way to switch afterwards. Each design's `#coaches` section contains no button or link.
2. **Voice coaching, explained:** live voice coaching is the core of the app. The site describes it and runs no session; the in-browser demo was deleted, not hidden.
3. **FAQ content:** the AI, coaching, product, and price context that answers trust and purchase objections, from `src/content/faq.ts`.
4. **App conversion:** accurate promotion of the iOS app and Delirio Plus through the App Store, with every store link going through `AppStoreLink` to `/app`.
5. **Planning ownership:** the coach prepares and adapts the plan. The user retains agency without carrying the workout-planning burden.
6. **Continuity:** Delirio helps a user return after schedule changes, uncertainty, missed sessions, or a lapse without framing the return as failure or another start from zero.
7. **Asks nothing:** the site has no questionnaire, form, or input of any kind. Anything that asks the visitor a question needs a privacy-policy change and a session-replay mask, and puts every conversion after it under the health-disclosure rule in `CLAUDE.md`.
8. **Conversion readiness:** each major content unit should resolve a real visitor question about relevance, differentiation, consequence, feasibility, urgency, recognition, or belonging without manufacturing fear or social proof.
9. **GLP-1-first relevance:** primary journeys address strength, changing energy, continuity, and the transition beyond short-term weight loss without prescribing, diagnosing, treating, or replacing clinical care.

The July 2026 visual direction was dark-first. The December 2026 redesign replaced it: the landing page is one design, `sticker`: light, in violet, cream and yellow, matching the App Store page. The shared brand colour is the app icon's violet, `#6A3CCD`. Four other designs were tried and retired (`docs/retired-designs.md`). Work from the design's own directory, not from a site-wide theme. Treat [Hims](https://www.hims.com/) as inspiration for generous space, short content blocks, direct headings, focused calls to action, and clear section rhythm—not as a brand, copy, component, or trade-dress template.

### Current implementation facts

As of 2026-12-23. `CLAUDE.md` is the authority and wins where this list disagrees with it.

- Entry path: `index.html -> src/main.tsx -> src/App.tsx -> src/pages/Landing.tsx -> LandingFrame -> src/variants/<id>/Page.tsx`. Every public route is prerendered at build time.
- The landing page has one design under `src/variants/`, `sticker`. Another could be added and chosen by `?v=<id>`; every retired id (`a`, `b`, `c`, `classic`, `screen`, `thread`, `duo`, `sheet`) opens `sticker`. `src/variants/README.md` states the rules every design follows; `src/variants/rules.test.ts` checks them; each design's `Page.test.tsx` runs the shared landing contract, `src/landing/contract.tsx`, which fails a design that breaks a site rule (store links, conversions, no form or input, anchors, headings, the header download link, `#coaches` asking nothing, prices, the FAQ, retired claims, alt text, axe).
- Every word, price and product fact comes from `src/content/`; prices derive from the constants in `src/config/product.ts`. What the site may and may not claim is in `docs/claims-ledger.md`.
- Each design styles itself in its own stylesheet under its root class (`.<id>-page`) and ships its own fonts. There is no site-wide design system or token file; `src/index.css` (pre-compiled Tailwind) and `src/styles/base.css` are the only global stylesheets.
- The legal pages (Terms, Privacy, Support, Data deletion) use `src/components/LandingLegalShell.tsx`, with its own neutral header and footer styled by `src/styles/legal.css`, independent of any landing design.
- Coach art and real app captures come from the asset kit, `src/assets/kit/` (import through `index.ts`).
- The audience is expected to be mobile-heavy because Delirio is an iOS app. Validate at 390x844 first, then 820x1180 and 1440x900.
- Acquisition routes through `/app` (`https://delirio.fit/app`), a static interstitial at `public/app.html` that hands off to the verified listing `id6756231078` and returns the tab to the landing page afterwards. Every store link renders through `AppStoreLink`, which also reports the conversion. The page shows exactly one download link at any scroll position.
- Redirects live in `public/_redirects`. `netlify.toml` is ignored in production and must not be used for them — see `docs/deployment.md`.

## Agents

- `ui-guru.agent.md`: visual language, themes, palettes, typography, design-system primitives, and style tokens.
- `ux-guru.agent.md`: layout, interaction design, accessibility, responsiveness, and end-to-end usability.
- `knowledge-researcher.agent.md`: deep web research, evidence evaluation, reasoning, and decision-ready synthesis tailored to another agent.

## Shared operating rules

1. Inspect the existing component, styling, routing, and testing conventions before editing.
2. Prefer reusable system-level improvements over one-off page fixes, while keeping changes proportional to the task.
3. Preserve current product behavior unless the task explicitly changes it.
4. Add or update colocated Jest `*.test.tsx` tests for every relevant React component changed.
5. Add integration tests for important user journeys affected by the work. Journey tests may live in an existing integration-test directory or beside the feature when no convention exists.
6. Test user-visible behavior and accessibility semantics instead of implementation details or brittle style snapshots.
7. If Jest and React Testing Library are not configured, establish the smallest compatible TypeScript/JSDOM setup before adding Jest tests. Do not silently substitute another unit-test runner.
8. Run the relevant tests, typecheck, and lint after implementation. Report any command that cannot run and why.
9. When both disciplines are involved, `ui-guru` owns visual-system decisions and `ux-guru` owns interaction, accessibility, responsive behavior, and journey acceptance criteria.
10. Keep claims honest and source-backed. Fitness coaching is not medical diagnosis or therapy; preserve the FAQ's explicit boundaries and do not invent testimonials, outcomes, certifications, or safety claims. Product facts and copy change in `src/content/`, never in a component, and are checked against `docs/claims-ledger.md`.
11. Use `knowledge-researcher` when a decision requires substantial external evidence. Before searching, it must read the receiving agent's complete constitution and profile that agent's responsibilities, vocabulary, workflow, deliverables, tests, boundaries, and existing knowledge. It may investigate standards, papers, datasets, blogs, case studies, videos and transcripts, talks, podcasts, local files, user reports, current competitors, and adjacent products. The requesting agent provides the decision and relevant constraints; the researcher returns a cited brief and categorized reference packet packaged specifically for that agent rather than a generic report or unrelated product changes.
12. Work on a landing design stays inside its own `src/variants/<id>/` directory, and the design must pass the landing contract without skips. Work that would add a form, an input, a question, or an in-browser coaching session is a product decision with privacy consequences (`CLAUDE.md`), not a design change.
