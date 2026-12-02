# Redesign asset kit

Optimised, already-derived art for the site redesign: current coach art (plain and as die-cut
stickers), real app captures, and a short silent product loop. **Import from `./index.ts` and
nothing else** — every export carries its file at two sizes, intrinsic width and height, alt text,
and the coach it shows. `contact-sheet.webp` shows everything.

```tsx
import { irisThumbsUp, captureWorkoutSetIris, loopWorkoutSetIris, srcSet } from '@/assets/kit';

<img src={irisThumbsUp.sticker.lg.src} srcSet={srcSet(irisThumbsUp.sticker)} sizes="(max-width: 600px) 45vw, 420px"
     width={irisThumbsUp.sticker.lg.width} height={irisThumbsUp.sticker.lg.height} alt={irisThumbsUp.alt} />

<video autoPlay muted loop playsInline poster={loopWorkoutSetIris.poster.src}
       width={loopWorkoutSetIris.width} height={loopWorkoutSetIris.height} aria-label={loopWorkoutSetIris.alt}>
  <source src={loopWorkoutSetIris.webm} type="video/webm" />
  <source src={loopWorkoutSetIris.mp4} type="video/mp4" />
</video>
```

Do not import the coach masters, the old `src/images/` art, or anything from the App Store frames
instead. If something you need is missing, say so; do not draw or generate it.

## What exists

| Family | Exports | Files | Sizes |
|---|---|---|---|
| Coach figures | `reedStanding`, `reedArmsFoldedAnkleCrossed`, `reedArmsFoldedKneeForward`, `reedArmsFoldedLegsCrossed`, `reedArmsFolded`, `reedThreeQuarter`, `reedStreetBomber`, `reedOnPhone`, `reedPointing`, `reedThumbsUp`, `reedWaistUp`, `irisStanding`, `irisThumbsUp`, `irisHandOnHipAnklesCrossed`, `irisFlex`, `irisHandOnHip`, `irisThreeQuarter`, `irisStreetCropHoodie`, `irisCallingOut`, `irisCheckingPhone`, `irisCelebrating`, `irisWaistUp`; all in `coachFigures` | `coaches/` | full body 486x1000 and 972x2000; waist-up 641x1000 and 1283x2000; each plain and `.sticker` — 33–51 KB small, 78–139 KB large |
| Coach heads | `reedHeadNeutral`, `reedHeadHappy`, `reedHeadListening`, `reedHeadOnPhone`, and the same four for Iris; all in `coachHeads` | `heads/` | 256 and 640 square — 7–10 KB / 19–31 KB |
| App captures | 31 December app screens, including six chat threads and the coach picker; all in `appCaptures` | `captures/` | 400 and 800 wide (x870 / x1740) — 7–34 KB / 15–75 KB |
| Product loop | `loopWorkoutSetIris` | `video/` | 600x1304, 9.7 s, silent: mp4 391 KB, webm 319 KB, poster 28 KB |

Every image is WebP (alpha where the art has it). The whole kit is about 9.5 MB on disk; no page
should ship more than a handful of it.

## Coach art

All from the catalog's current set: the v3 full-body renders (2026-09-07), the six v1 gesture poses
added in December 2026 (`reedOnPhone`, `reedPointing`, `reedThumbsUp`, `irisCallingOut`,
`irisCheckingPhone`, `irisCelebrating`), and the v2 heads (re-derived onto the v3 body face). Sizes: the small file is for phones, the large for a desktop hero
up to about 900 CSS px tall at 2x.

- **One box for every full-body file.** All twenty full-body figures, both coaches, sit on the same
  1400x2880-master-pixel box, so at the same CSS height every pose is at the same scale and stands on
  the same baseline; Reed and Iris side by side at equal heights are correctly proportioned. The box
  includes room for the sticker outline and shadow, so a figure fills about 92% of its file's height.
- **Plain and sticker are interchangeable.** Same pixel size, figure in the same place: switching a
  figure to its `.sticker` never shifts the layout.
- **Stickers** have a white outline baked in (0.8% of the file height: 8 px on the small files, 16 px
  on the large) and the store frames' soft shadow, rgb(24,10,60) at 34%, dropped straight down. They
  were checked at 100% on violet `#6A3CCD` and cream `#F7F2E8`. Do not add a CSS outline on top.
- **Waist-up art runs off the bottom edge**, and its sticker leaves the bottom open. Put it on an edge
  (the bottom of a section or card), never floating.
- **Edges are defringed.** The masters were rendered on black and their edge pixels carry it; every
  kit file has that cleaned, so the art sits on light grounds without a dark rim.
- **Heads** are the catalog's 2048 squares reduced whole, so they mask to a circle cleanly. There is no
  talking head (the coaches' viseme heads are deprecated); `listening` is the closest, and `on-phone`
  suits "the coach texts you".

### Before you put art side by side

- **Reed's four folded-arm poses read almost identically at small sizes** (they differ only in the
  legs). Use one per view. Iris's poses are genuinely distinct gestures.
- **Waist-up art is a different face group.** Its skin is lighter and the faces slightly different
  from both the full bodies and the heads. Never show a waist-up next to a full body or a head at a
  size where faces can be compared.
- **The v3 faces are neutral** (Reed's mouth is a flat line); the six December poses smile, some with
  teeth showing. They are the same character, but a smiling pose next to a neutral one reads as a
  change of mood, so pair them on purpose. The coaches in the App Store frames are not catalog art
  and are not in this kit. Do not lift them from the frames, and do not mix those frames with this
  art in one composition.
- **The December poses, before you place them** (each catalog description has more):
  - `reedPointing` points to the viewer's right only, and short-range: the fingertip is about a
    sixth of the figure's width past his sleeve. Put what he points at close beside him on that side.
  - `reedOnPhone` holds the phone to the ear on the viewer's left, and the raised elbow makes it wider
    on that side than the default.
  - `irisCelebrating` is the widest pose (both fists up); `irisCheckingPhone` the narrowest, and she
    looks at the phone, not the viewer, so it is wrong where she should address the visitor.
  - The three Iris poses are slightly fuller through the hips and upper thighs than `irisStanding`
    (5–9%, the same build as `irisHandOnHip`), with heavier eyeliner. Fine on their own; noticeable
    beside `irisStanding` at the same height.
- **Heads next to bodies**: consistent faces, but a head file carries roughly three times the facial
  resolution of a body, so a big head beside a small body looks sharper than it.

## App captures

See `captures/README.md` for each file's source, capture date, kind and app version, and the rules
for using them. In short: captures from 2026-12-02 of a 2.6.0 (build 27) Debug build, taken after
the app's seeded data was rewritten, all **dark mode** — the app is dark-only. Every number is
plausible and agrees across screens, so a pin or caption may point at a weight where that is the
natural thing to say. `source: 'simulator'` files have a real 9:41 status bar; `source: 'preview'`
files are SwiftUI preview renders with no status bar. Frame them in CSS.

- They are not catalog assets: nothing will tell you when a screen goes out of date. **Some bake in
  dates** — results ("Wednesday, December 2"), check-in review ("Dec 2, 2026"), the profile's week
  strip, "Nov 28" and the chart dates in the bench history — and these age first.
- **The chat captures are preview renders of sample conversations** written as fixtures
  (`captureChat*`, `captureWorkoutCallVoiceLogReed`, `captureCheckInNoteReed`): the app's real chat
  screen, not a member's messages. Show one as what the chat looks like, with a caption that says
  the conversation is a sample. The two Iris in-call captures are simulator captures whose coach
  lines are the live staging coach's, on a debug profile.
- The two Reed workout captures with the camera on show a fixture image in the camera tile (a
  different person, not a real camera feed), as the store's "checks your form on camera" frame does.
  Wherever one is shown, say beside it that the camera view is a sample image.
- **Keep off pages**: `captureResultsRecords` (a "Form Score" whose basis is unconfirmed) and
  `captureCheckInNoteReed` (a workout done on another day than planned, which reads as
  rescheduling). `captureProfileIris` shows the edge of a form score under its tab bar; keep it off
  too unless that is settled.
- Iris's captures are one profile (Full Body A, Full Body B, rest; split squats 20 lb each, bench
  65 lb), Reed's another (push, pull, legs, rest; bench 135 lb). `captureCallReed` asks about
  yesterday's pull day, so it fits only beside a push, pull, legs plan; `captures/README.md` lists
  the other pairs that disagree.
- **iMessage has no capture**: the November thread (`screenshot_imessage-coach-thread_v1`, a coach
  discussing a user's shoulder) was removed in the 2026-12-01 claims audit and not replaced. Show
  iMessage in words.

## Product loop

9.7 s cut (12.1–21.8 s) of the December simulator take `dec-workout-cfr.mp4` (2026-12-02, 2.6.0):
Iris coaching set 1 of 3 of a Bulgarian split squat, 20 lb each for 11 reps, the dumbbell model
mid-rep. 9.7 s is one whole rep cycle of the demonstration video, and a frame-difference search over
the set found this the cleanest seam while Iris is on screen (no shorter window loops without a
visible jump); at the seam the top-left session clock steps back (0:19 to 0:10) and the set timer
from 1:55 to 2:00. No audio track at all, so `autoplay muted` is honest. H.264 High (`+faststart`,
CRF 26) and VP9 (CRF 36), 30 fps; the poster is the first frame.

## Rebuilding

- `scripts/assets/build_kit.py` rebuilds every file, this manifest, `captures/README.md` and the
  contact sheet; its tables are the source of truth for names, alt text and choices. It needs the
  catalog masters fetched to a scratch directory (no `--lock`) and the DelirioApp checkout.
- `scripts/assets/coach_art.py` makes one coach file. To make a sticker at another size, run it with
  the box from the lockfile: `uv run scripts/assets/coach_art.py MASTER OUT --box 92,12,1400,2880
  --height 1400 --sticker`, then `delirio-assets pin <id> --file OUT --derived-by "<that command with
  MASTER OUT>"`.
- Every coach file is pinned in `.delirio-assets.lock`, so
  `delirio-assets check` reports them when the catalog moves on; follow its remedy.
