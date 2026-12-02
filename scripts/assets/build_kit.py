# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow==11.3.0"]
# ///
"""Rebuild the redesign asset kit in src/assets/kit/ from its sources.

    delirio-assets fetch <id> --to MASTERS        # each catalog id named below, no --lock
    uv run scripts/assets/build_kit.py MASTERS [--app /path/to/DelirioApp] [--only coaches,heads,captures,loop,sheet]

Writes every kit file, `src/assets/kit/index.ts`, `captures/README.md`, the contact
sheet, and `MASTERS/pins.tsv`: one line per catalog-derived file with the catalog id,
the repo path and the exact transform, ready for
`delirio-assets pin <id> --file <path> --derived-by "<transform>"` from the repo root.

Coach art goes through scripts/assets/coach_art.py; the app captures and the loop are
not catalog assets (the catalog has no November captures and no video kind), so they
are converted from the app repo's work directory and recorded in captures/README.md.
"""
import argparse
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[2]
KIT = REPO / "src/assets/kit"
COACH_ART = "scripts/assets/coach_art.py"

# Shared crop boxes, in master pixels. Every full-body file sits on one 1400x2880 box
# centred on the master canvas, so all poses of both coaches share scale and baseline.
FULL_BODY_BOX = "92,12,1400,2880"
WAIST_UP_BOX = "-82,91,1748,2725"
HEAD_BOX = "0,0,2048,2048"
BODY_HEIGHTS = (1000, 2000)
HEAD_HEIGHTS = (256, 640)
CAPTURE_WIDTHS = (400, 800)

# name, coach, catalog id, framing, alt
COACHES = [
    ("reedStanding", "reed", "coach-reed_full-body-default_v3", "full-body",
     "Reed, the Delirio coach, standing front-on with his arms at his sides, in a black T-shirt, black shorts and a dark olive cap."),
    ("reedArmsFoldedAnkleCrossed", "reed", "coach-reed_full-body-pose-1_v3", "full-body",
     "Reed standing with his arms folded and one ankle crossed over the other, in his gym kit."),
    ("reedArmsFoldedKneeForward", "reed", "coach-reed_full-body-pose-2_v3", "full-body",
     "Reed with his arms folded and one knee bent forward, in his gym kit."),
    ("reedArmsFoldedLegsCrossed", "reed", "coach-reed_full-body-pose-3_v3", "full-body",
     "Reed leaning casually with his arms folded and his legs crossed at the ankle, in his gym kit."),
    ("reedArmsFolded", "reed", "coach-reed_full-body-raw_v3", "full-body",
     "Reed standing square with his arms folded across his chest, in his gym kit."),
    ("reedThreeQuarter", "reed", "coach-reed_full-body-angle-45_v3", "full-body",
     "Reed turned three-quarters to the side, arms relaxed, in his gym kit."),
    ("reedStreetBomber", "reed", "coach-reed_full-body-outfit-2_v3", "full-body",
     "Reed in street clothes: a dark olive bomber jacket over a white T-shirt, jeans and white trainers."),
    # The December 2026 gesture poses (v1): drawn outside the catalog's generator, on the v3 canvas,
    # scale and baseline. Reed's point is short-range and aims only to the viewer's right.
    ("reedOnPhone", "reed", "coach-reed_full-body-pose-4_v1", "full-body",
     "Reed smiling broadly with a phone held to his ear, in his gym kit."),
    ("reedPointing", "reed", "coach-reed_full-body-pose-5_v1", "full-body",
     "Reed with a slight smile, pointing at something just beside him, in his gym kit."),
    ("reedThumbsUp", "reed", "coach-reed_full-body-pose-6_v1", "full-body",
     "Reed giving a thumbs-up with a warm, open smile, in his gym kit."),
    ("reedWaistUp", "reed", "coach-reed_waist-up-default_v3", "waist-up",
     "Reed from the thighs up, facing the camera with a steady expression, in a black T-shirt and olive cap."),
    ("irisStanding", "iris", "coach-iris_full-body-default_v3", "full-body",
     "Iris, the Delirio coach, standing front-on with her arms at her sides, in a black sports bra and leggings, her blonde hair in a braided crown."),
    ("irisThumbsUp", "iris", "coach-iris_full-body-pose-1_v3", "full-body",
     "Iris giving a thumbs-up with her other hand on her hip, in her gym kit."),
    ("irisHandOnHipAnklesCrossed", "iris", "coach-iris_full-body-pose-2_v3", "full-body",
     "Iris standing easy with one hand on her hip and her ankles crossed, in her gym kit."),
    ("irisFlex", "iris", "coach-iris_full-body-pose-3_v3", "full-body",
     "Iris flexing one bicep with her other hand on her hip, in her gym kit."),
    ("irisHandOnHip", "iris", "coach-iris_full-body-raw_v3", "full-body",
     "Iris standing with one hand on her hip and her weight on one leg, in her gym kit."),
    ("irisThreeQuarter", "iris", "coach-iris_full-body-angle-45_v3", "full-body",
     "Iris turned three-quarters to the side, arms relaxed, in her gym kit."),
    ("irisStreetCropHoodie", "iris", "coach-iris_full-body-outfit-3_v3", "full-body",
     "Iris in street clothes: a cream cropped hoodie, light-blue high-waisted jeans and white trainers."),
    # December 2026 gesture poses (v1). Slightly fuller through the hips than irisStanding.
    ("irisCallingOut", "iris", "coach-iris_full-body-pose-4_v1", "full-body",
     "Iris calling out with one hand raised beside her open, smiling mouth and the other on her hip, in her gym kit."),
    ("irisCheckingPhone", "iris", "coach-iris_full-body-pose-5_v1", "full-body",
     "Iris looking down with a small smile at a phone held in both hands at her waist, in her gym kit."),
    ("irisCelebrating", "iris", "coach-iris_full-body-pose-6_v1", "full-body",
     "Iris cheering with both fists raised and a big smile, in her gym kit."),
    ("irisWaistUp", "iris", "coach-iris_waist-up-default_v3", "waist-up",
     "Iris from the thighs up, facing the camera with a faint smile, in a black sports bra."),
]

HEADS = [
    ("reedHeadNeutral", "reed", "coach-reed_head-default_v2", "neutral", "Reed's face, neutral and steady, looking at the camera."),
    ("reedHeadHappy", "reed", "coach-reed_head-expression-happy_v2", "happy", "Reed grinning broadly."),
    ("reedHeadListening", "reed", "coach-reed_head-effect-listening-smile_v2", "listening", "Reed listening with a small closed smile."),
    ("reedHeadOnPhone", "reed", "coach-reed_head-effect-idle-phone_v2", "on-phone", "Reed glancing down at a phone held in his hand."),
    ("irisHeadNeutral", "iris", "coach-iris_head-default_v2", "neutral", "Iris's face with a faint, warm smile, looking at the camera."),
    ("irisHeadHappy", "iris", "coach-iris_head-expression-happy_v2", "happy", "Iris smiling widely."),
    ("irisHeadListening", "iris", "coach-iris_head-effect-listening-smile_v2", "listening", "Iris listening with a closed smile."),
    ("irisHeadOnPhone", "iris", "coach-iris_head-effect-idle-phone_v2", "on-phone", "Iris glancing at a phone held in her hand."),
]

# name, file stem, source file in work-2026-11/captures, kind, captured, coach, screen, alt
CAPTURES = [
    ("captureHomeReed", "home-reed", "sim-home-reed.png", "simulator", "2026-11-20", "reed", "home",
     "Delirio home screen with today's plan, a Legs workout, and a blue Start Workout button."),
    ("captureHomeIris", "home-iris", "sim-home-iris.png", "simulator", "2026-11-20", "iris", "home",
     "Delirio home screen with today's plan, Full Body A, and a purple Start Workout button."),
    ("captureProgramPushReed", "program-push-reed", "sim-program-push-reed.png", "simulator", "2026-11-20", "reed", "program",
     "The Program tab on a push-pull-legs split, showing the Push day's exercises with sets, reps and rest."),
    ("captureProgramFullBodyIris", "program-full-body-iris", "sim-program-fullbodyA-iris.png", "simulator", "2026-11-20", "iris", "program",
     "The Program tab showing Full Body A: Bulgarian squat, bench press, lat pulldown and crunch."),
    ("capturePlanOverviewIris", "plan-overview-iris", "preview-program-reveal-overview-iris.png", "preview", "2026-11-20", "iris", "plan-reveal",
     "A newly built training plan, Ember Studio, laid out day by day with exercise photos."),
    ("capturePlanKickoffReed", "plan-kickoff-reed", "preview-program-reveal-kickoff-reed.png", "preview", "2026-11-20", "reed", "plan-reveal",
     "Reed in a blue ring above the line 'We start with Lower Body. Let's make it count.' and an I'm Ready button."),
    ("captureWorkoutSetReedCamera", "workout-set-reed-camera", "preview-workout-active-set-coach-talking-reed.png", "preview", "2026-11-20", "reed", "workout-set",
     "A back squat set in progress with the camera on: the lifter's own camera view in the corner, Reed speaking, and a set timer."),
    ("captureWorkoutSetReedReverseFly", "workout-set-reed-reverse-fly", "preview-workout-active-set-female-reed.png", "preview", "2026-11-20", "reed", "workout-set",
     "A bent-over reverse fly set in progress, with the camera view in the corner and the rep and weight dials."),
    ("captureWorkoutSetIris", "workout-set-iris", "sim-workout-active-set-iris.png", "simulator", "2026-11-20", "iris", "workout-set",
     "A Bulgarian split squat set in progress with Iris coaching: the reps and weight for the set, and a running set timer."),
    ("captureRestReed", "rest-reed", "preview-workout-rest-target-reed.png", "preview", "2026-11-20", "reed", "rest",
     "The rest timer at 1:29, with the next set's target, bench press 135 lb for 10, and a note on what unlocks a heavier weight."),
    ("captureRestIris", "rest-iris", "sim-workout-rest-iris.png", "simulator", "2026-11-20", "iris", "rest",
     "The rest timer at 1:27 between Bulgarian split squat sets, with the next set's target and the set just done, waiting to be logged."),
    ("captureWorkoutCallIris", "workout-call-iris", "sim-workout-incall-chat-iris-3.png", "simulator", "2026-11-20", "iris", "workout-call",
     "The transcript of Iris coaching during a workout call: the target for the set, a caution to stop if the left knee complains, and cues to stay tall and drive through the front foot."),
    ("captureJournalLogged", "journal-logged", "preview-journal-logged-lb.png", "preview", "2026-11-21", None, "journal",
     "The workout journal with goblet squat sets logged by weight, reps and effort."),
    ("captureLogRecap", "log-recap", "preview-log-recap-lb.png", "preview", "2026-11-20", None, "log-recap",
     "Log Your Sets: a recap asking the user to confirm the weights and reps for unlogged sets."),
    ("captureResultsRecords", "results-records", "preview-results-two-records.png", "preview", "2026-11-21", None, "results",
     "Push Day results: 32 minutes, 1,160 lb volume, a form score of 87, and two new records."),
    ("captureExerciseHistoryIris", "exercise-history-iris", "sim-exercise-history-bench-iris.png", "simulator", "2026-11-20", "iris", "exercise-history",
     "Bench press history: last time against next time, and a three-month progress chart of the top set."),
    ("captureCallReed", "call-reed", "preview-coach-call-reed.png", "preview", "2026-11-20", "reed", "call",
     "A voice call with Reed asking how Thursday's session felt, with mute, speaker and end-call buttons."),
    ("captureCheckInForm", "check-in-form", "preview-checkin-form.png", "preview", "2026-11-20", None, "check-in",
     "A weekly check-in asking 'How has your training been?' with answers from Great to Rough."),
    ("captureCheckInReviewReed", "check-in-review-reed", "preview-checkin-detail-review-reed.png", "preview", "2026-11-20", "reed", "check-in",
     "Reed's review of a weekly check-in, suggesting an extra set on squats and bench, above the user's answers."),
    ("captureProfileIris", "profile-iris", "sim-profile-iris.png", "simulator", "2026-11-20", "iris", "profile",
     "The profile screen with workout, minute, calorie and rep totals, a November calendar, and check-ins."),
]
# Removed 2026-12-01 after the claims audit, so no page can pick them up again:
# captureIMessageIris (catalog screenshot_imessage-coach-thread_v1: the coach
# discussing a user's shoulder and when to load a movement again) and the three
# chat preview renders: captureChatIrisReschedule (rescheduling, which the app no
# longer does), captureChatReedProgress (a workout streak, which the app does not
# show) and captureChatReedForm (the coach guessing at the cause of back pain).

LOOP = {
    "name": "loopWorkoutSetIris",
    "stem": "loop-workout-set-iris",
    "source": "video/takes/v3-workout-cfr.mp4",
    "start": 9.5,
    "duration": 6.0,
    "width": 600,
    "alt": "A Bulgarian split squat set in progress in the Delirio app, with Iris coaching.",
}

CAPTURE_VERSION = {
    "2026-11-20": "2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted)",
    "2026-11-21": "2.4.0 (development build, 2026-11-21)",
}


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, cwd=REPO)


def dims(path: Path) -> tuple[int, int]:
    with Image.open(path) as im:
        return im.size


def coach_jobs(masters: Path):
    jobs = []
    for name, coach, cid, framing, _ in COACHES:
        stem = kebab(name)
        box = WAIST_UP_BOX if framing == "waist-up" else FULL_BODY_BOX
        extra = ["--bleed-bottom", "--close", "0.03"] if framing == "waist-up" else []
        for h in BODY_HEIGHTS:
            for sticker in (False, True):
                out = f"src/assets/kit/coaches/{stem}{'-sticker' if sticker else ''}-{h}.webp"
                args = ["--box", box, "--height", str(h)] + (["--sticker"] + extra if sticker else [])
                jobs.append((cid, out, args))
    for name, coach, cid, _, _ in HEADS:
        stem = kebab(name)
        for h in HEAD_HEIGHTS:
            jobs.append((cid, f"src/assets/kit/heads/{stem}-{h}.webp", ["--box", HEAD_BOX, "--height", str(h)]))
    return jobs


def kebab(name: str) -> str:
    return "".join("-" + c.lower() if c.isupper() else c for c in name)


def build_coaches(masters: Path, pins: list) -> None:
    jobs = coach_jobs(masters)
    (KIT / "coaches").mkdir(parents=True, exist_ok=True)
    (KIT / "heads").mkdir(parents=True, exist_ok=True)

    def one(job):
        cid, out, args = job
        run(["uv", "run", "-q", COACH_ART, str(masters / f"{cid}.png"), out] + args)

    with ThreadPoolExecutor(4) as pool:
        list(pool.map(one, jobs))
    for cid, out, args in jobs:
        pins.append((cid, out, " ".join(["uv run", COACH_ART, "MASTER", "OUT"] + args)))


def cwebp_args(width: int) -> list[str]:
    return ["-quiet", "-q", "80", "-m", "6", "-sharp_yuv", "-resize", str(width), "0"]


def build_captures(app: Path, masters: Path, pins: list) -> None:
    out_dir = KIT / "captures"
    out_dir.mkdir(parents=True, exist_ok=True)
    for _, stem, src, *_ in CAPTURES:
        for w in CAPTURE_WIDTHS:
            run(["cwebp", *cwebp_args(w), str(app / "screenshots/work-2026-11/captures" / src), "-o", str(out_dir / f"{stem}-{w}.webp")])
    write_capture_readme()


def write_capture_readme() -> None:
    rows = []
    for name, stem, src, kind, date, coach, screen, _ in CAPTURES:
        rows.append(f"| `{stem}-{{400,800}}.webp` | `{name}` | `screenshots/work-2026-11/captures/{src}` | {date} | "
                    f"{'simulator capture (real 9:41 status bar)' if kind == 'simulator' else 'SwiftUI preview render (no status bar)'} | "
                    f"{CAPTURE_VERSION[date]} | {coach or '-'} |")
    text = f"""# App captures

Real captures of the Delirio iOS app (dark mode; the app is dark-only), converted to WebP at
{CAPTURE_WIDTHS[0]} and {CAPTURE_WIDTHS[1]} px wide from 1206x2622 PNGs. Built by
`scripts/assets/build_kit.py` (cwebp `{' '.join(cwebp_args(0)[:-2])} -resize <width> 0`).

**These are not catalog assets** (CLAUDE.md: app screenshots are not catalog assets in this repo),
so the lockfile does not track them and `delirio-assets check` will never say they are out of date.
This table is their only record. Sources are in the DelirioApp repo (gitignored work directory):
`/Users/amiralsad/Projects/DelirioApp/screenshots/work-2026-11/captures/`.

- **simulator capture**: taken from the iOS simulator, with a clean 9:41 status bar baked in.
- **preview render**: a SwiftUI preview rendered with seeded fixture data (the ui-snapshots
  pipeline). No status bar; put one in the frame if the layout needs it.

App version: every capture was taken from a development build carrying MARKETING_VERSION 2.4.0
(bumped in DelirioApp #402, committed 2026-11-20 03:29 -0500, during the capture session). The
same UI shipped in 2.5.0 (2026-11-22) and, per the commit log, no change through 2.6.0
(2026-11-25) touched these screens visually; the one caveat is #413, which reworked the Exercise
History chart's measure picker (`exercise-history-iris`).

Dates are baked into some screens and will age: "Wednesday, November 18" (results), "Nov 20, 2026"
(check-in review), the November calendar on the profile, and dates in the history chart.

| Files | Manifest name | Source | Captured | Kind | App version | Coach |
|---|---|---|---|---|---|---|
{chr(10).join(rows)}

Removed after the claims audit (2026-12-01), and not to be re-added: the iMessage thread (catalog
`screenshot_imessage-coach-thread_v1`; the coach discussing a user's shoulder) and the chat
renders `chat-iris-reschedule` (rescheduling, which the app no longer does), `chat-reed-progress`
(a workout streak) and `chat-reed-form` (the coach guessing at the cause of back pain).

Seeded test data shows in some screens and must not be pointed at, captioned or repeated on a
page: `workout-set-iris`, `rest-iris`, `workout-call-iris` and the product loop show 142.5 lb in
each hand for split squats, and `journal-logged` a 137.5 lb goblet squat followed by 41.25 lb sets.
`workout-call-iris` and `check-in-review-reed` also carry talk about a knee: keep them off pages.
"""
    (KIT / "captures/README.md").write_text(text)


def build_loop(app: Path) -> None:
    src = app / "screenshots/work-2026-11" / LOOP["source"]
    out = KIT / "video"
    out.mkdir(parents=True, exist_ok=True)
    stem = out / LOOP["stem"]
    common = ["ffmpeg", "-v", "error", "-y", "-ss", str(LOOP["start"]), "-i", str(src), "-t", str(LOOP["duration"]),
              "-an", "-vf", f"scale={LOOP['width']}:-2:flags=lanczos,format=yuv420p"]
    run(common + ["-c:v", "libx264", "-profile:v", "high", "-preset", "veryslow", "-crf", "24", "-g", "60",
                  "-movflags", "+faststart", "-tag:v", "avc1", "-map_metadata", "-1", f"{stem}.mp4"])
    run(common + ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "34", "-row-mt", "1", "-deadline", "good",
                  "-cpu-used", "1", "-g", "60", "-map_metadata", "-1", f"{stem}.webm"])
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(LOOP["start"]), "-i", str(src), "-frames:v", "1",
         "-vf", f"scale={LOOP['width']}:-2:flags=lanczos", f"{stem}-poster.png"])
    run(["cwebp", "-quiet", "-q", "80", "-m", "6", "-sharp_yuv", f"{stem}-poster.png", "-o", f"{stem}-poster.webp"])
    os.remove(f"{stem}-poster.png")


def ts_image(path: str) -> str:
    w, h = dims(REPO / path)
    return f"{{ src: {import_name(path)}, width: {w}, height: {h} }}"


def import_name(path: str) -> str:
    stem = Path(path).stem
    parts = stem.replace("-", " ").split()
    return "img_" + "_".join(parts)


def write_manifest() -> None:
    imports: list[str] = []
    body: list[str] = []

    def imp(path: str) -> str:
        rel = "./" + str(Path(path).relative_to("src/assets/kit"))
        imports.append(f"import {import_name(path)} from '{rel}';")
        return ts_image(path)

    body.append("// ---------------------------------------------------------------- coaches: bodies")
    names = []
    for name, coach, cid, framing, alt in COACHES:
        stem = kebab(name)
        sm, lg = (imp(f"src/assets/kit/coaches/{stem}-{h}.webp") for h in BODY_HEIGHTS)
        ssm, slg = (imp(f"src/assets/kit/coaches/{stem}-sticker-{h}.webp") for h in BODY_HEIGHTS)
        body.append(f"""export const {name}: CoachArt = {{
  coach: '{coach}',
  framing: '{framing}',
  catalogId: '{cid}',
  alt: {json.dumps(alt)},
  sm: {sm},
  lg: {lg},
  sticker: {{ sm: {ssm}, lg: {slg} }},
}};""")
        names.append(name)
    body.append(f"\n/** Every full-body and waist-up figure, in kit order (Reed first). */\nexport const coachFigures: readonly CoachArt[] = [{', '.join(names)}];")

    body.append("\n// ---------------------------------------------------------------- coaches: heads")
    names = []
    for name, coach, cid, expression, alt in HEADS:
        stem = kebab(name)
        sm, lg = (imp(f"src/assets/kit/heads/{stem}-{h}.webp") for h in HEAD_HEIGHTS)
        body.append(f"""export const {name}: CoachHead = {{
  coach: '{coach}',
  expression: '{expression}',
  catalogId: '{cid}',
  alt: {json.dumps(alt)},
  sm: {sm},
  lg: {lg},
}};""")
        names.append(name)
    body.append(f"\nexport const coachHeads: readonly CoachHead[] = [{', '.join(names)}];")

    body.append("\n// ---------------------------------------------------------------- app captures")
    names = []
    for name, stem, src, kind, date, coach, screen, alt in CAPTURES:
        sm, lg = (imp(f"src/assets/kit/captures/{stem}-{w}.webp") for w in CAPTURE_WIDTHS)
        theme = "dark"
        body.append(f"""export const {name}: AppCapture = {{
  screen: '{screen}',
  coach: {f"'{coach}'" if coach else 'null'},
  source: '{kind}',
  theme: '{theme}',
  captured: '{date}',
  alt: {json.dumps(alt)},
  sm: {sm},
  lg: {lg},
}};""")
        names.append(name)
    body.append(f"\nexport const appCaptures: readonly AppCapture[] = [{', '.join(names)}];")

    body.append("\n// ---------------------------------------------------------------- product loop")
    stem = LOOP["stem"]
    for ext in ("mp4", "webm"):
        rel = f"./video/{stem}.{ext}"
        imports.append(f"import {import_name(stem + '-' + ext)} from '{rel}';")
    poster = imp(f"src/assets/kit/video/{stem}-poster.webp")
    pw, ph = dims(KIT / f"video/{stem}-poster.webp")
    body.append(f"""export const {LOOP['name']}: ProductLoop = {{
  coach: 'iris',
  alt: {json.dumps(LOOP['alt'])},
  width: {pw},
  height: {ph},
  durationSeconds: {LOOP['duration']},
  mp4: {import_name(stem + '-mp4')},
  webm: {import_name(stem + '-webm')},
  poster: {poster},
}};""")

    header = """// GENERATED by scripts/assets/build_kit.py -- edit the tables there, not this file.
//
// The redesign asset kit: optimised coach art, app captures and a product loop. Import from
// here and nothing else; README.md beside this file says what each family is for and what to
// watch for. Every image comes at two sizes: pair them with `srcSet()`.

export type Coach = 'reed' | 'iris';

export type KitImage = {
  src: string;
  /** Intrinsic pixel width. */
  width: number;
  /** Intrinsic pixel height. */
  height: number;
};

export type CoachArt = {
  coach: Coach;
  /** full-body: one shared box for every pose of both coaches (same scale, same baseline).
   *  waist-up: runs off the bottom edge; place it on an edge. */
  framing: 'full-body' | 'waist-up';
  /** The catalog master this was derived from (see .delirio-assets.lock). */
  catalogId: string;
  alt: string;
  /** Phone size. */
  sm: KitImage;
  /** Desktop size. */
  lg: KitImage;
  /** Same canvas and figure position, with a baked white die-cut outline and soft shadow. */
  sticker: { sm: KitImage; lg: KitImage };
};

export type CoachHead = {
  coach: Coach;
  expression: 'neutral' | 'happy' | 'listening' | 'on-phone';
  catalogId: string;
  alt: string;
  sm: KitImage;
  lg: KitImage;
};

export type AppCapture = {
  /** The app screen or feature shown. */
  screen: string;
  /** The coach whose colour and art the screen carries; null for coach-neutral screens. */
  coach: Coach | null;
  /** simulator: real 9:41 status bar. preview: SwiftUI preview render, no status bar. */
  source: 'simulator' | 'preview';
  /** The app is dark-only; kept so a frame can ask. */
  theme: 'dark' | 'light';
  /** Capture date (YYYY-MM-DD). */
  captured: string;
  alt: string;
  sm: KitImage;
  lg: KitImage;
};

export type ProductLoop = {
  coach: Coach;
  alt: string;
  width: number;
  height: number;
  durationSeconds: number;
  /** H.264, faststart, no audio track. */
  mp4: string;
  /** VP9, no audio track. List it first in <source> order; Safari takes the mp4. */
  webm: string;
  poster: KitImage;
};

/** `srcset` for a two-size kit image, e.g. `<img src={a.lg.src} srcSet={srcSet(a)} sizes="…">`. */
export function srcSet(pair: { sm: KitImage; lg: KitImage }): string {
  return [pair.sm, pair.lg].map((i) => `${i.src} ${i.width}w`).join(', ');
}
"""
    text = "\n".join(imports) + "\n\n" + header + "\n" + "\n\n".join(body) + "\n"
    (KIT / "index.ts").write_text(text)


def contact_sheet() -> None:
    font = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", 18)
    small = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", 13)
    W = 2000
    rows = []

    def label_row(title, tiles, ground, tile_h):
        x, y = 16, 40
        canvas = Image.new("RGB", (W, tile_h + 86), ground)
        d = ImageDraw.Draw(canvas)
        ink = (255, 255, 255) if sum(ground) < 400 else (17, 17, 20)
        d.text((16, 10), title, fill=ink, font=font)
        for k, (path, label) in enumerate(tiles):
            im = Image.open(path).convert("RGBA")
            im = im.resize((round(im.width * tile_h / im.height), tile_h), Image.LANCZOS)
            if x + im.width > W - 16:
                break
            bg = Image.new("RGBA", im.size, ground + (255,))
            bg.alpha_composite(im)
            canvas.paste(bg.convert("RGB"), (x, y))
            d.text((x, y + tile_h + 4 + 16 * (k % 2)), label, fill=ink, font=small)  # staggered: labels outrun tiles
            x += im.width + 14
        rows.append(canvas)

    def by_coach(suffix):
        return [[(KIT / f"coaches/{kebab(n)}{suffix}-1000.webp", kebab(n)) for n, c, *_ in COACHES if c == coach]
                for coach in ("reed", "iris")]
    grey, violet, cream = (128, 128, 128), (106, 60, 205), (247, 242, 232)
    for title, suffix, ground in (("Coach figures (plain), 1000/2000 px tall", "", grey),
                                  ("Stickers on violet #6A3CCD", "-sticker", violet),
                                  ("Stickers on cream #F7F2E8", "-sticker", cream)):
        reed, iris = by_coach(suffix)
        label_row(title, reed, ground, 300)
        label_row("", iris, ground, 300)
    label_row("Heads, 256/640 px", [(KIT / f"heads/{kebab(n)}-640.webp", kebab(n)) for n, *_ in HEADS], grey, 200)
    caps = [(KIT / f"captures/{s}-400.webp", s) for _, s, *_ in CAPTURES]
    for i in range(0, len(caps), 12):
        label_row("App captures, 400/800 px wide" if i == 0 else "", caps[i:i + 12], (40, 40, 40), 300)
    label_row("Product loop poster (6 s, silent)", [(KIT / f"video/{LOOP['stem']}-poster.webp", LOOP["stem"])], (40, 40, 40), 300)
    H = sum(r.height for r in rows)
    sheet = Image.new("RGB", (W, H))
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    sheet.save(KIT / "contact-sheet.webp", quality=82, method=6)


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("masters", type=Path)
    p.add_argument("--app", type=Path, default=Path("/Users/amiralsad/Projects/DelirioApp"))
    p.add_argument("--only", default="coaches,captures,loop,manifest,sheet",
                   help="comma list; 'readme' rewrites captures/README.md alone ('captures' also does)")
    a = p.parse_args()
    only = set(a.only.split(","))
    pins: list = []
    if "coaches" in only:
        build_coaches(a.masters, pins)
    if "captures" in only:
        build_captures(a.app, a.masters, pins)
    if "readme" in only and "captures" not in only:
        write_capture_readme()
    if "loop" in only:
        build_loop(a.app)
    if "manifest" in only:
        write_manifest()
    if "sheet" in only:
        contact_sheet()
    if pins:
        with open(a.masters / "pins.tsv", "w") as f:
            for row in pins:
                f.write("\t".join(row) + "\n")
        print(f"{len(pins)} pins -> {a.masters / 'pins.tsv'}")


if __name__ == "__main__":
    sys.exit(main())
