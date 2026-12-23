# Styling

## Where styles live

| Stylesheet | Loads on | Holds |
|---|---|---|
| `src/index.css` | every page | Pre-compiled Tailwind v4 output: its preflight (zeroed margins, no list bullets, headings at body size) and some utilities. Not rebuilt here; Tailwind is not a dependency. |
| `src/styles/base.css` | every page | `html { scroll-behavior: smooth; scroll-padding-top: 64px }` and zero margins on `html`, `body`, `#root`. Nothing else belongs here. |
| `src/variants/<id>/<id>.css` | that design only | The whole design, tokens included, scoped under `.<id>-page`. |
| `src/landing/*.css` | the designs | The shared parts (`PhoneFrame`, `MessagesThread`, `Callout`, `VoiceButton`), one sheet each, under one class prefix each. Designs restyle them through their custom properties and `className`. |
| `src/styles/legal.css` | the legal pages | The legal shell and its prose, tokens included, scoped under `.legal-page`. |

There is no shared design system across designs and no shared tokens: each design and the legal shell
style themselves from the two global sheets' baseline, so restyling one cannot move another. The
scoping rules for designs are in `src/variants/README.md` and checked by `src/variants/rules.test.ts`.
The legal pages do not use Tailwind utility classes, because `index.css` holds only some of them.

The shared brand colour is the app icon's violet, `#6A3CCD` (favicon, `theme-color`, social card,
`app.html`, the legal pages' accents). `public/app.html` and `public/404.html` carry their own inline
styles, since neither loads the app bundle.

## Rules for new UI

- Build at 390 px first, then tablet and desktop.
- Tap targets are at least 44×44 CSS pixels.
- Colour is never the only cue for a state; pair it with text, an icon, shape or position.
- Motion keeps its meaning under `prefers-reduced-motion`, and autoplaying media can be paused.
- Explanatory copy sits on solid surfaces at a comfortable measure.
- Let content set section height; do not force marketing sections to `100vh`.
- Fonts are self-hosted `woff2` files in the design's own directory; nothing loads from a font CDN.
