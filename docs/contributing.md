# Contributing

## Pre-commit checklist

Before opening a PR:

```
npm run typecheck   # must pass
npm run lint        # 0 errors, and no warnings beyond the two recorded in CLAUDE.md
npm test            # must pass
npm run build       # must produce build/
npm run test:seo    # after the build, when routes, the head, _redirects or a design changed
```

Then check the change in a browser at a phone width first; `CLAUDE.md` (**Verifying changes**) has the
procedure.

`npm run format` is available but is not run automatically; do not reformat unrelated files in the
same PR.

## Coding rules

- No versioned imports. `import x from "package@1.2.3"` is a Figma Make codegen artifact and will break
  the build. Always use clean specifiers (`from "package"`).
- No Figma Make codegen artifacts in `src/`; do not reintroduce them by pasting Figma exports.
- Product copy, prices and facts come from `src/content`; never type them into a component.
- A landing design changes only files in its own `src/variants/<id>/` directory. Its rules are in
  `src/variants/README.md`.
- Prefer existing semantic controls before adding a UI dependency.
- Match the Prettier config (`.prettierrc`). Don't reformat existing files in unrelated PRs.

## Adding a new route

There is no SPA catch-all, so a route that is not prerendered is a 404 in production. A new route needs:

1. `<Route path="/your-path" element={<YourPage />} />` in `src/App.tsx`.
2. The path in the route lists of `scripts/prerender.mjs` and `scripts/test-seo.mjs`.
3. A definition in `src/config/seo.ts` (title, description, canonical path with a trailing slash,
   robots).
4. An entry in `public/sitemap.xml`, only if it should be indexed.

A legal or long-form page wraps its content in `LandingLegalShell`, which supplies its own skip link,
header and footer, and passes plain semantic markup styled by `src/styles/legal.css`.
