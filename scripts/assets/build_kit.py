# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow==11.3.0"]
# ///
"""Rebuild the redesign asset kit in src/assets/kit/ from its sources.

    delirio-assets fetch <id> --to MASTERS        # each catalog id named below, no --lock
    uv run scripts/assets/build_kit.py MASTERS [--app /path/to/DelirioApp] [--only bezel,coaches,captures,loop,voices,manifest,sheet]

Writes every kit file, `src/assets/kit/index.ts`, `captures/README.md`, the contact
sheet, and `MASTERS/pins.tsv`: one line per catalog-derived file with the catalog id,
the repo path and the exact transform, ready for
`delirio-assets pin <id> --file <path> --derived-by "<transform>"` from the repo root.

Coach art goes through scripts/assets/coach_art.py; the app captures and the loop are
not catalog assets (the catalog has no such captures and no video kind), so they are
converted from the app repo's work directory (CAPTURE_DIR) and recorded in captures/README.md.
Captures are resized and converted, never cropped or retouched, with one addition: the SwiftUI
preview renders carry no status bar, so they get the 9:41 one the app repo's own snapshot
gallery draws (`status_bar_added`). Simulator captures already have a real one.

The phone frame comes from the app repo's bezel through scripts/assets/bezel.py, and the
coaches' recorded lines from its coach picker; neither is a catalog asset.
"""
import argparse
import importlib.util
import json
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[2]
KIT = REPO / "src/assets/kit"
COACH_ART = "scripts/assets/coach_art.py"
BEZEL_ART = "scripts/assets/bezel.py"

# In the DelirioApp checkout.
BEZEL = "scripts/bezels/iphone-17-pro.png"
SNAPSHOT_GALLERY = "scripts/snapshot-gallery.py"
STATUS_BAR_DEVICE = "iPhone 17 Pro"
VOICE_DIR = "DelirioApp/Resources/Audio/UX/voicelines/coachSelection"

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
    ("reedFistBump", "reed", "coach-reed_full-body-pose-6_v2", "full-body",
     "Reed holding out a fist for a fist bump, with a small closed smile, in his gym kit."),
    ("reedClipboard", "reed", "coach-reed_full-body-pose-7_v1", "full-body",
     "Reed holding up a violet clipboard with a checklist and pointing at it with a pencil, in his gym kit."),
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

# Figures made to sit on an edge (a phone, a card). `contact` is the master row that goes on the
# edge; `scale` is how much larger the master draws the coach than a full-body master does.
# name, coach, catalog id, framing, box, heights, contact, scale, alt
LEDGES = [
    ("reedLedgeWatching", "reed", "coach-reed_waist-up-ledge-watching_v1", "ledge-lean", (-112, -121, 2256, 1944), (675, 1350), 1823, 1.95,
     "Reed leaning on his folded arms and looking down with a small, approving smile."),
    ("reedLedgeWriting", "reed", "coach-reed_full-body-ledge-writing_v1", "ledge-seat", (428, -30, 1120, 2160), (750, 1500), 1278, 1,
     "Reed sitting on an edge, writing below him with an oversized yellow pencil."),
    ("irisLedgeCallout", "iris", "coach-iris_waist-up-ledge-callout_v1", "ledge-lean", (-32, -127, 2016, 2016), (700, 1400), 1889, 2,
     "Iris leaning on her forearm and calling out, one hand cupped beside her smiling mouth."),
    ("irisLedgePhone", "iris", "coach-iris_full-body-ledge-phone_v1", "ledge-seat", (476, -30, 1120, 2160), (750, 1500), 1346, 1,
     "Iris sitting on an edge with her legs crossed, laughing at a message on her phone."),
]

# Both coaches in one picture, at the full bodies' scale and on their box height.
DUO = ("duoHighFive", "marketing-brand_duo-high-five_v1", "8,-20,2592,2880",
       "Reed and Iris giving each other a high-five, both in gym kit.")

# name, catalog id, box, large height (the small file is half), alt. Drawn with the figures' outline width.
PROPS = [
    ("propKettlebell", "marketing_prop-kettlebell_v1", "-80,-80,714,918", 638, "A black and violet kettlebell."),
    ("propDumbbell", "marketing_prop-dumbbell_v1", "-80,-80,912,862", 598, "A black hex dumbbell."),
    ("propTrophy", "marketing_prop-trophy_v1", "-80,-80,878,894", 620, "A gold trophy cup."),
    ("propStopwatch", "marketing_prop-stopwatch_v1", "-80,-80,773,967", 672, "A black stopwatch with a violet hand."),
    ("propWaterBottle", "marketing_prop-water-bottle_v1", "-80,-80,548,982", 682, "A violet sports water bottle."),
    ("propTowel", "marketing_prop-towel_v1", "-80,-80,866,825", 572, "A folded white gym towel with violet stripes."),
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

# Where the captures and the take live in the DelirioApp checkout (a gitignored work directory).
CAPTURE_DIR = "screenshots/work-2026-12-captures"

# name, file stem, source file in CAPTURE_DIR, kind, captured, coach, screen, alt.
# Alt text says what each image actually shows, numbers included: the December set's data is
# plausible and consistent, so nothing here has to be talked around.
CAPTURES = [
    ("captureHomeReed", "home-reed", "sim-home-reed.png", "simulator", "2026-12-02", "reed", "home",
     "Delirio home screen showing today's plan, Legs, 33 minutes, with a blue Start Workout button."),
    ("captureHomeIris", "home-iris", "sim-home-iris.png", "simulator", "2026-12-02", "iris", "home",
     "Delirio home screen showing today's plan, Full Body A, 24 minutes, with a purple Start Workout button."),
    ("captureProgramPushReed", "program-push-reed", "sim-program-push-reed.png", "simulator", "2026-12-02", "reed", "program",
     "The Program tab on a push, pull, legs and rest cycle, showing the Push day: bench press, push-up, pike push-up and front raise, each with its sets, reps and rest."),
    ("captureProgramFullBodyIris", "program-full-body-iris", "sim-program-fullbodyA-iris.png", "simulator", "2026-12-02", "iris", "program",
     "The Program tab on a Full Body A, Full Body B and rest cycle, showing Full Body A: Bulgarian squat, bench press, lat pulldown and crunch, each with its sets, reps and rest."),
    ("capturePlanOverviewIris", "plan-overview-iris", "preview-program-reveal-overview-iris.png", "preview", "2026-12-02", "iris", "plan-reveal",
     "A new training plan, Three-Day Strength, laid out day by day with exercise photos: a lower-body day built around the squat, then an upper-body day."),
    ("capturePlanKickoffReed", "plan-kickoff-reed", "preview-program-reveal-kickoff-reed.png", "preview", "2026-12-02", "reed", "plan-reveal",
     "Reed in a blue ring above the line 'We start with Lower Body. Let's make it count.' and an I'm Ready button."),
    ("captureWorkoutSetReedCamera", "workout-set-reed-camera", "preview-workout-active-set-coach-talking-reed.png", "preview", "2026-12-02", "reed", "workout-set",
     "A back squat set in progress with the camera on: 135 lb for 10 reps, set 1 of 3, a camera view in the corner showing a sample image, Reed speaking, and the set timer."),
    ("captureWorkoutSetReedReverseFly", "workout-set-reed-reverse-fly", "preview-workout-active-set-female-reed.png", "preview", "2026-12-02", "reed", "workout-set",
     "A bent-over reverse fly set in progress with the camera on: 10 lb each for 10 reps, set 1 of 3, with a camera view in the corner showing a sample image."),
    ("captureWorkoutSetIris", "workout-set-iris", "sim-workout-active-set-iris.png", "simulator", "2026-12-02", "iris", "workout-set",
     "A Bulgarian split squat set in progress, set 1 of 3: 11 reps at 20 lb each, with the set timer running."),
    ("captureRestReed", "rest-reed", "preview-workout-rest-target-reed.png", "preview", "2026-12-02", "reed", "rest",
     "The rest timer at 1:29 between bench press sets: the next set's target, 135 lb for 10, a note that all three sets at 12 unlocks 140 lb, and set 1, 135 lb for 11, ready to log."),
    ("captureRestIris", "rest-iris", "sim-workout-rest-iris.png", "simulator", "2026-12-02", "iris", "rest",
     "The rest timer at 1:26 between Bulgarian split squat sets, with Iris speaking: the next set's target, 20 lb each for 9, one more rep than last time, and set 2, 20 lb each for 10, ready to log."),
    ("captureWorkoutCallIris", "workout-call-iris", "sim-workout-incall-chat-iris.png", "simulator", "2026-12-02", "iris", "workout-call",
     "The in-call chat during a workout with Iris: her spoken cues for a Bulgarian split squat set, written out, starting with twenty pounds each for eleven reps."),
    ("captureWorkoutCallLoggedIris", "workout-call-logged-iris", "sim-workout-incall-logged-iris.png", "simulator", "2026-12-02", "iris", "workout-call",
     "The in-call chat during a workout with Iris: her cues for the set, then '20 for 11' typed in, and Iris logging twenty pounds each for eleven reps and saying it back."),
    ("captureWorkoutCallVoiceLogReed", "workout-call-voice-log-reed", "preview-workout-incall-voice-log-reed.png", "preview", "2026-12-02", "reed", "workout-call",
     "The in-call chat with Reed: '135 for 10' said out loud and Reed saying it back, then a typed question about squat depth and his answer."),
    ("captureJournalLogged", "journal-logged", "preview-journal-logged-lb.png", "preview", "2026-12-02", "reed", "journal",
     "The workout journal on goblet squats, set 1 of 3: 50 lb for 12 logged at 70% effort, two more sets at 50 lb to go, and bench press next at 135 lb for 10."),
    ("captureLogRecap", "log-recap", "preview-log-recap-lb.png", "preview", "2026-12-02", "reed", "log-recap",
     "Log Your Sets: 18 sets not logged yet, with goblet squats at 50 lb for 10 and lat pulldowns at 120 lb for 12, 11 and 10 waiting to be confirmed."),
    ("captureLogRecapShort", "log-recap-short", "preview-log-recap-short-lb.png", "preview", "2026-12-02", "reed", "log-recap",
     "Log Your Sets: 6 sets not logged yet, lat pulldowns at 120 lb for 12, 11 and 10 and bench press at 135 lb for 11, 10 and 9, waiting to be confirmed."),
    ("captureResultsRecords", "results-records", "preview-results-two-records.png", "preview", "2026-12-02", "reed", "results",
     "Push Day results for Wednesday, December 2: 32 minutes, 4,365 lb volume, 163 calories, a form score of 87, and two new records, a 135 lb bench press and the most volume in a workout."),
    ("captureExerciseHistoryIris", "exercise-history-iris", "sim-exercise-history-bench-iris.png", "simulator", "2026-12-02", "iris", "exercise-history",
     "Bench press history: last time 65 lb for 10, 9 and 8, next time 65 lb for 11, 10 and 9, and a chart of the top set rising from 55 to 65 lb."),
    ("captureCallReed", "call-reed", "preview-coach-call-reed.png", "preview", "2026-12-02", "reed", "call",
     "A voice call with Reed, two minutes in, his caption asking how pull day went yesterday, with mute, speaker and end-call buttons."),
    ("captureCheckInForm", "check-in-form", "preview-checkin-form.png", "preview", "2026-12-02", None, "check-in",
     "A check-in asking 'How has your training been?' with answers from Great to Rough."),
    ("captureCheckInNoteReed", "check-in-note-reed", "preview-checkin-note.png", "preview", "2026-12-02", "reed", "check-in",
     "A check-in page asking 'Anything Reed should know?', with the user's note that Thursday ran late at work, so they did that workout on Saturday."),
    ("captureCheckInReviewReed", "check-in-review-reed", "preview-checkin-detail-review-reed.png", "preview", "2026-12-02", "reed", "check-in",
     "Reed's review of a check-in: two solid weeks, and since the workouts felt too easy, an offer to add a set to split squats and bench, above the user's answers and note."),
    ("captureProfileIris", "profile-iris", "sim-profile-iris.png", "simulator", "2026-12-02", "iris", "profile",
     "The profile screen with totals of 6 workouts, 197 minutes, 985 calories and 756 reps, this week's calendar, and the start of the sessions list."),
    ("captureChatIrisSwap", "chat-iris-swap", "preview-chat-iris-swap.png", "preview", "2026-12-02", "iris", "chat",
     "The chat with Iris: the only bench at the gym is taken, so the user asks to swap the split squats, and Iris swaps them for reverse lunges for today, same 3 sets of 10."),
    ("captureChatIrisLogged", "chat-iris-logged", "preview-chat-iris-logged.png", "preview", "2026-12-02", "iris", "chat",
     "The chat with Iris: after a morning workout she notes kettlebell deadlifts at 35, up from 30 last time, and when asked what's next, says a rest day, then Full Body A."),
    ("captureChatIrisMissed", "chat-iris-missed", "preview-chat-iris-missed.png", "preview", "2026-12-02", "iris", "chat",
     "The chat with Iris: the user missed a morning workout, Iris says Full Body A is still next, and changes the weekday workout reminder from 7 to 6:30."),
    ("captureChatReedShorten", "chat-reed-shorten", "preview-chat-reed-shorten.png", "preview", "2026-12-02", "reed", "chat",
     "The chat with Reed: with about 20 minutes free, the user asks to cut legs down, and Reed keeps split squats and sumo deadlifts and drops goblet squats and glute bridges for today."),
    ("captureChatReedLogged", "chat-reed-logged", "preview-chat-reed-logged.png", "preview", "2026-12-02", "reed", "chat",
     "The chat with Reed: bench at 135 for 10, 9 and 8, up from 130 last time, and the same weight next time with one more rep on the last set."),
    ("captureChatReedNext", "chat-reed-next", "preview-chat-reed-next.png", "preview", "2026-12-02", "reed", "chat",
     "The chat with Reed: pull day done, and Reed says legs is next, split squats, sumo deadlifts, goblet squats and glute bridges, about 45 minutes."),
    ("captureCoachPicker", "coach-picker", "preview-pickcoach-selection.png", "preview", "2026-12-02", None, "coach-picker",
     "Meet Your Coach, the app's coach picker: Reed, steady, direct, dependable, and Iris, warm, patient, no judgement, each with a line in their own words and buttons to hear them or start with them."),
]
# Not in the kit: the December results, session-detail and profile-session captures beyond
# `results-records` (they show a "Form Score" whose basis is unconfirmed), the tall session-detail
# render, and the November iMessage thread and chat renders removed after the 2026-12-01 claims
# audit (a shoulder conversation, rescheduling, a streak, the coach guessing at back pain).

LOOP = {
    "name": "loopWorkoutSetIris",
    "stem": "loop-workout-set-iris",
    "source": "video/takes/dec-workout-cfr.mp4",
    # One whole rep cycle (9.7 s), at the seam a frame-difference search over the set found cleanest
    # while Iris is on screen: the body region changes across the seam by about an eighth of an
    # ordinary frame-to-frame step. No shorter window loops without a visible jump.
    "start": 12.1,
    "duration": 9.7,
    "width": 600,
    # A notch above the November cut's CRF (24/34), to keep a 9.7 s loop light enough to autoplay
    # on cellular; the numbers and the figure stay sharp at 600 px.
    "crf_h264": 26,
    "crf_vp9": 36,
    "alt": "A Bulgarian split squat set in progress in the Delirio app, 20 lb each for 11 reps, with Iris coaching.",
}

# name, coach, file stem in VOICE_DIR, every word of the recording.
# The app prints only the second half of each (`selectionVoicelineQuote`, the same words as
# `coaches[id].quote` in src/content); the recording opens with the coach's name first. Checked
# against the audio with a local Whisper transcription on 2026-12-22.
VOICES = [
    ("voiceReed", "reed", "reed",
     "I\u2019m Reed. I like to keep it simple. Show up, do the work, and I\u2019ll make sure you\u2019re doing it right."),
    ("voiceIris", "iris", "iris",
     "Hey, I\u2019m Iris. I pay attention to how things feel. If something\u2019s off, I want to know."),
]
# The sources differ by 1.6 LU and sit near -25 LUFS, quiet beside anything else on a phone.
VOICE_LUFS = -17

APP_VERSION = "2.6.0 (build 27), Debug build of DelirioApp PR #429"


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, cwd=REPO)


def dims(path: Path) -> tuple[int, int]:
    with Image.open(path) as im:
        return im.size


def sticker_line(height: int, times: int) -> list[str]:
    """The full bodies' 16 px outline and shadow at 2000 px tall, as fractions of another file height."""
    return [w for flag, px in (("--outline", 16), ("--shadow-offset", 16), ("--shadow-blur", 20))
            for w in (flag, f"{px * times / height:.5f}")]


def art_jobs(path: str, cid: str, box: str, heights: tuple[int, int], line: list[str]):
    # `--box=` because these boxes start with a minus sign, which argparse reads as a flag.
    return [(cid, f"src/assets/kit/{path}{'-sticker' if sticker else ''}-{h}.webp",
             [f"--box={box}", "--height", str(h)] + (["--sticker"] + line if sticker else []))
            for h in heights for sticker in (False, True)]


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
    for name, _, cid, framing, box, heights, _, _, _ in LEDGES:
        lean = framing == "ledge-lean"
        line = sticker_line(heights[1], 2 if lean else 1) + (["--bleed-bottom"] if lean else [])
        jobs += art_jobs(f"coaches/{kebab(name)}", cid, ",".join(map(str, box)), heights, line)
    name, cid, box, _ = DUO
    jobs += art_jobs(f"coaches/{kebab(name)}", cid, box, BODY_HEIGHTS, [])
    for name, cid, box, height, _ in PROPS:
        jobs += art_jobs(f"props/{kebab(name)}", cid, box, (height // 2, height), sticker_line(height, 1))
    for name, coach, cid, _, _ in HEADS:
        stem = kebab(name)
        for h in HEAD_HEIGHTS:
            jobs.append((cid, f"src/assets/kit/heads/{stem}-{h}.webp", ["--box", HEAD_BOX, "--height", str(h)]))
    return jobs


def kebab(name: str) -> str:
    return "".join("-" + c.lower() if c.isupper() else c for c in name)


def build_coaches(masters: Path, pins: list, names: set[str]) -> None:
    jobs = [j for j in coach_jobs(masters)
            if not names or Path(j[1]).stem.rsplit("-", 1)[0].removesuffix("-sticker") in {kebab(n) for n in names}]
    (KIT / "props").mkdir(parents=True, exist_ok=True)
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


def snapshot_gallery(app: Path):
    """The app repo's snapshot-gallery.py as a module, for its bezel geometry and status bar."""
    spec = importlib.util.spec_from_file_location("snapshot_gallery", app / SNAPSHOT_GALLERY)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)

    # It draws the clock in SF at the font file's default weight, Regular. iOS draws it Semibold,
    # and these captures sit beside simulator ones that show the real thing.
    regular = module.status_font

    def semibold(size):
        font = regular(size)
        try:
            axes = [axis["default"] for axis in font.get_variation_axes()]
            names = [axis["name"] for axis in font.get_variation_axes()]
            axes[names.index(b"Weight")] = 590
            font.set_variation_by_axes(axes)
        except (OSError, ValueError):
            pass  # a fallback font with no weight axis
        return font

    module.status_font = semibold
    return module


def status_bar_added(gallery, source: Path) -> Image.Image:
    """`source` with the gallery's 9:41 status bar in the ears beside the Dynamic Island."""
    spec = gallery.DEVICE_SPECS[STATUS_BAR_DEVICE]
    bezel = gallery.load_bezel(STATUS_BAR_DEVICE)
    x, y, w, h = spec["cutout"]
    shot = Image.open(source).convert("RGBA")
    if shot.size != (w, h):
        sys.exit(f"{source.name} is {shot.size}, not a {STATUS_BAR_DEVICE} screen")
    canvas = Image.new("RGBA", bezel.size, (0, 0, 0, 0))
    canvas.paste(shot, (x, y))
    gallery.draw_status_bar(canvas, STATUS_BAR_DEVICE, spec, bezel)
    return canvas.crop((x, y, x + w, y + h)).convert("RGB")


def build_captures(app: Path, masters: Path, pins: list) -> None:
    out_dir = KIT / "captures"
    out_dir.mkdir(parents=True, exist_ok=True)
    gallery = snapshot_gallery(app)
    with tempfile.TemporaryDirectory() as tmp:
        for _, stem, src, kind, *_ in CAPTURES:
            source = app / CAPTURE_DIR / src
            if kind == "preview":
                framed = Path(tmp) / f"{stem}.png"
                status_bar_added(gallery, source).save(framed)
                source = framed
            for w in CAPTURE_WIDTHS:
                run(["cwebp", *cwebp_args(w), str(source), "-o", str(out_dir / f"{stem}-{w}.webp")])
    write_capture_readme()


def build_bezel(app: Path) -> None:
    done = subprocess.run(["uv", "run", "-q", BEZEL_ART, str(app / BEZEL), str(KIT / "frame")],
                          check=True, cwd=REPO, capture_output=True, text=True)
    (KIT / "frame/geometry.json").write_text(done.stdout)


def build_voices(app: Path) -> None:
    out = KIT / "voice"
    out.mkdir(parents=True, exist_ok=True)
    for _, _, stem, _ in VOICES:
        source = app / VOICE_DIR / f"{stem}.mp3"
        # Two-pass loudnorm in linear mode: one plain gain, no compression of the performance.
        aim = f"loudnorm=I={VOICE_LUFS}:TP=-1:LRA=11"
        probe = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(source), "-af", f"{aim}:print_format=json", "-f", "null", "-"],
                               check=True, capture_output=True, text=True).stderr
        m = json.loads(probe[probe.rindex("{"):probe.rindex("}") + 1])
        measured = (f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
                    f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
        run(["ffmpeg", "-v", "error", "-y", "-i", str(source), "-vn", "-map_metadata", "-1", "-af", f"{aim}:{measured}",
             "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "64k", str(out / f"{stem}.mp3")])


def seconds(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         check=True, capture_output=True, text=True).stdout
    return round(float(out), 2)


def write_capture_readme() -> None:
    rows = []
    for name, stem, src, kind, date, coach, screen, _ in CAPTURES:
        rows.append(f"| `{stem}-{{400,800}}.webp` | `{name}` | `{CAPTURE_DIR}/{src}` | {date} | "
                    f"{'simulator capture (real 9:41 status bar)' if kind == 'simulator' else 'SwiftUI preview render (9:41 status bar added here)'} | "
                    f"{APP_VERSION} | {coach or '-'} |")
    text = f"""# App captures

Real captures of the Delirio iOS app (dark mode; the app is dark-only), converted to WebP at
{CAPTURE_WIDTHS[0]} and {CAPTURE_WIDTHS[1]} px wide from 1206x2622 PNGs. Built by
`scripts/assets/build_kit.py` (cwebp `{' '.join(cwebp_args(0)[:-3])} -resize <width> 0`).

**These are not catalog assets** (CLAUDE.md: app screenshots are not catalog assets in this repo),
so the lockfile does not track them and `delirio-assets check` will never say they are out of date.
This table is their only record. Sources are in the DelirioApp repo (gitignored work directory),
whose own `README.md` says how each file was produced:
`/Users/amiralsad/Projects/DelirioApp/{CAPTURE_DIR}/`.

- **simulator capture**: taken from the iOS simulator (iPhone 17, iOS 27.2) on a debug profile's
  seeded data, with a clean 9:41 status bar baked in. Where a coach speaks, the words are the live
  staging coach's.
- **preview render**: a SwiftUI preview rendered with fixture data (the ui-snapshots pipeline).
  The render has no status bar, so `build_kit.py` draws the 9:41 one the app repo's own
  `{SNAPSHOT_GALLERY}` puts on its framed snapshots. Nothing else in the image is touched.

Checked under the phone frame's Dynamic Island on 2026-12-22: no capture puts content behind it.
`exercise-history-iris` is a sheet over the history list, and the dimmed week strip behind the
sheet runs under the status bar's clock and battery, as it does on a phone; prefer another capture
where the top of the screen is what people look at.

App version: every file was captured on 2026-12-02 from DelirioApp 2.6.0 (build 27), a Debug build
of the `marketing-capture-fixtures` branch (DelirioApp PR #429), after the debug-profile and preview
fixture data was rewritten so every screen shows numbers a real person could have. The two coaches'
data agree across screens: Iris's profile trains Full Body A, Full Body B and a rest day (split
squats 20 lb each, bench 65 lb), Reed's push, pull, legs and a rest day (bench 135 lb, goblet squat
50 lb).

Dates are baked into some screens and will age: "Wednesday, December 2" (results), "Dec 2, 2026"
(check-in review), the week strip on the profile (titled "November 2026" while it runs Nov 29 to
Dec 5, which is how the app labels it), "Nov 28" and the dates in the history chart.

Four December sources are byte-for-byte the November files they replace (`sim-home-iris.png`,
`sim-home-reed.png`, `sim-program-fullbodyA-iris.png`, `preview-checkin-form.png`): those screens
carry no data the rewrite touched. The capture README dates every file 2026-12-02, and this table
follows it.

What the pages may and may not do with them:

- **Every `chat` capture, `workout-call-voice-log-reed` and `check-in-note-reed` show sample
  conversations**, written as preview fixtures: the real chat screen, not a real member's messages.
  Never call them real conversations.
- **The camera view in `workout-set-reed-camera` and `workout-set-reed-reverse-fly` is a sample
  image** (a different person in a different gym). Never call it a real member or a real set.
- **Keep `results-records` off pages**: it shows a "Form Score" whose basis has not been confirmed.
  The profile's sessions list starts with one too, just under the tab bar in `profile-iris`.
- **Keep `check-in-note-reed` off pages**: the user's note about doing Thursday's workout on
  Saturday reads as rescheduling.
- **Don't pair what disagrees**: `home-reed` estimates legs at 33 minutes while `chat-reed-next`
  says about 45; `chat-iris-swap` swaps split squats because the only bench is taken while Full Body
  A also has bench press; `call-reed` asks about yesterday's pull day, so it belongs only beside a
  push, pull, legs plan.

| Files | Manifest name | Source | Captured | Kind | App version | Coach |
|---|---|---|---|---|---|---|
{chr(10).join(rows)}

The product loop (`video/loop-workout-set-iris.*`) is cut from `{CAPTURE_DIR}/{LOOP['source']}`, the
same day and build: {LOOP['start']} s to {round(LOOP['start'] + LOOP['duration'], 2)} s, one whole rep cycle,
silent.

Not in the kit: the December session-detail and profile-session captures (a "Form Score" again),
and the November iMessage thread (catalog `screenshot_imessage-coach-thread_v1`; the coach
discussing a user's shoulder) and chat renders removed after the claims audit of 2026-12-01
(rescheduling, a workout streak, the coach guessing at the cause of back pain). There is no
iMessage capture: `MessagesThread` (src/landing) draws a conversation inside the phone frame.
"""
    (KIT / "captures/README.md").write_text(text)


def build_loop(app: Path) -> None:
    src = app / CAPTURE_DIR / LOOP["source"]
    out = KIT / "video"
    out.mkdir(parents=True, exist_ok=True)
    stem = out / LOOP["stem"]
    common = ["ffmpeg", "-v", "error", "-y", "-ss", str(LOOP["start"]), "-i", str(src), "-t", str(LOOP["duration"]),
              "-an", "-vf", f"scale={LOOP['width']}:-2:flags=lanczos,format=yuv420p"]
    run(common + ["-c:v", "libx264", "-profile:v", "high", "-preset", "veryslow", "-crf", str(LOOP["crf_h264"]), "-g", "60",
                  "-movflags", "+faststart", "-tag:v", "avc1", "-map_metadata", "-1", f"{stem}.mp4"])
    run(common + ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", str(LOOP["crf_vp9"]), "-row-mt", "1", "-deadline", "good",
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

    def art(path: str, cid: str, heights, alt: str) -> str:
        sm, lg = (imp(f"src/assets/kit/{path}-{h}.webp") for h in heights)
        ssm, slg = (imp(f"src/assets/kit/{path}-sticker-{h}.webp") for h in heights)
        return f"""  catalogId: '{cid}',
  alt: {json.dumps(alt)},
  sm: {sm},
  lg: {lg},
  sticker: {{ sm: {ssm}, lg: {slg} }},
}};"""

    body.append("\n// ---------------------------------------------------------------- coaches: on an edge")
    names = []
    for name, coach, cid, framing, box, heights, contact, scale, alt in LEDGES:
        contact_y = round((contact - box[1]) / box[3] * 100, 2)
        body.append(f"export const {name}: LedgeArt = {{\n  coach: '{coach}',\n  framing: '{framing}',\n"
                    f"  contactY: {contact_y:g},\n  bodyHeight: {round(box[3] / scale / 2880, 3):g},\n"
                    + art(f"coaches/{kebab(name)}", cid, heights, alt))
        names.append(name)
    body.append(f"\nexport const ledgeFigures: readonly LedgeArt[] = [{', '.join(names)}];")
    name, cid, _, alt = DUO
    body.append(f"/** Both coaches in one picture. Same height box as the full bodies, so equal CSS heights are equal scale. */\nexport const {name}: StickerArt = {{\n" + art(f"coaches/{kebab(name)}", cid, BODY_HEIGHTS, alt))

    body.append("\n// ---------------------------------------------------------------- props")
    names = []
    for name, cid, _, height, alt in PROPS:
        body.append(f"export const {name}: StickerArt = {{\n" + art(f"props/{kebab(name)}", cid, (height // 2, height), alt))
        names.append(name)
    body.append(f"\nexport const props: readonly StickerArt[] = [{', '.join(names)}];")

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

    body.append("\n// ---------------------------------------------------------------- phone frame")
    geometry = json.loads((KIT / "frame/geometry.json").read_text())
    (sw, sh), (cx, cy, cw, ch), pad = geometry["size"], geometry["cutout"], geometry["pad"]
    plate_grow, plate_radius = geometry["plate"]
    sm, lg = (imp(f"src/assets/kit/frame/bezel-{w}.webp") for w in (540, 1350))
    ssm, slg = (imp(f"src/assets/kit/frame/bezel-sticker-{w}.webp") for w in (636, 1590))
    body.append(f"""/** The iPhone 17 Pro bezel. Use it through `PhoneFrame` (src/landing), which knows the geometry. */
export const phoneBezel: PhoneBezel = {{
  width: {sw},
  height: {sh},
  cutout: {{ x: {cx}, y: {cy}, width: {cw}, height: {ch}, radius: {geometry["clipRadius"]} }},
  plate: {{ grow: {plate_grow}, radius: {plate_radius} }},
  sm: {sm},
  lg: {lg},
  sticker: {{ pad: {pad}, sm: {ssm}, lg: {slg} }},
}};""")

    body.append("\n// ---------------------------------------------------------------- the coaches' voices")
    for name, coach, stem, transcript in VOICES:
        imports.append(f"import {import_name(stem + '-mp3')} from './voice/{stem}.mp3';")
        body.append(f"""export const {name}: CoachVoice = {{
  coach: '{coach}',
  transcript: {json.dumps(transcript, ensure_ascii=False)},
  durationSeconds: {seconds(KIT / f"voice/{stem}.mp3")},
  src: {import_name(stem + '-mp3')},
}};""")
    body.append("export const coachVoices: Readonly<Record<Coach, CoachVoice>> = { "
                + ", ".join(f"{coach}: {name}" for name, coach, *_ in VOICES) + " };")

    header = """// GENERATED by scripts/assets/build_kit.py -- edit the tables there, not this file.
//
// The redesign asset kit: optimised coach art, app captures, a product loop, the phone frame
// and the coaches' recorded lines. Import from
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

/** Cut-out art, plain and as a die-cut sticker. */
export type StickerArt = {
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

export type CoachArt = StickerArt & {
  coach: Coach;
  /** full-body: one shared box for every pose of both coaches (same scale, same baseline).
   *  waist-up: runs off the bottom edge; place it on an edge.
   *  ledge-lean, ledge-seat: made to sit on an edge; see `LedgeArt`. */
  framing: 'full-body' | 'waist-up' | 'ledge-lean' | 'ledge-seat';
};

/** A figure made to sit on the top edge of a phone or card.
 *  ledge-lean: behind the edge, the file's bottom flush on it. ledge-seat: in front, legs over the face. */
export type LedgeArt = CoachArt & {
  framing: 'ledge-lean' | 'ledge-seat';
  /** The row that goes on the edge, as a percent of the file's height from the top (plain and sticker alike). */
  contactY: number;
  /** Show the file at this fraction of a full-body file's height to give both coaches the same head size. */
  bodyHeight: number;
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
  /** simulator: real 9:41 status bar. preview: SwiftUI preview render, 9:41 status bar drawn in. */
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

export type PhoneBezel = {
  /** The bezel's own pixel size; every measure below is in these pixels. */
  width: number;
  height: number;
  /** Where the screen shows, and the corner radius that keeps a screen inside the body's curve. */
  cutout: { x: number; y: number; width: number; height: number; radius: number };
  /** A black plate behind the screen: how far it extends past the cutout, and its radius. */
  plate: { grow: number; radius: number };
  sm: KitImage;
  lg: KitImage;
  /** With a baked white die-cut outline and soft shadow, on a canvas `pad` larger on every side. */
  sticker: { pad: number; sm: KitImage; lg: KitImage };
};

export type CoachVoice = {
  coach: Coach;
  /** Every word of the recording. Longer than `coaches[id].quote`, which leaves out the greeting. */
  transcript: string;
  durationSeconds: number;
  /** MP3, mono, 64 kbit/s. */
  src: string;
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
    extra = [n for n, *_ in LEDGES] + [DUO[0]]
    for title, suffix, ground in (("On an edge, and the duo (plain)", "", grey), ("Stickers", "-sticker", violet), ("", "-sticker", cream)):
        label_row(title, [(next((KIT / "coaches").glob(f"{kebab(n)}{suffix}-[0-9]*.webp")), kebab(n)) for n in extra], ground, 300)
    for title, suffix, ground in (("Props (plain)", "", grey), ("Stickers", "-sticker", violet), ("", "-sticker", cream)):
        label_row(title, [(KIT / f"props/{kebab(n)}{suffix}-{h}.webp", kebab(n)) for n, _, _, h, _ in PROPS], ground, 200)
    label_row("Heads, 256/640 px", [(KIT / f"heads/{kebab(n)}-640.webp", kebab(n)) for n, *_ in HEADS], grey, 200)
    caps = [(KIT / f"captures/{s}-400.webp", s) for _, s, *_ in CAPTURES]
    for i in range(0, len(caps), 12):
        label_row("App captures, 400/800 px wide" if i == 0 else "", caps[i:i + 12], (40, 40, 40), 300)
    label_row(f"Product loop poster ({LOOP['duration']} s, silent)", [(KIT / f"video/{LOOP['stem']}-poster.webp", LOOP["stem"])], (40, 40, 40), 300)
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
    p.add_argument("--names", default="", help="comma list of export names: limits the 'coaches' step to these figures, heads and props")
    p.add_argument("--only", default="bezel,coaches,captures,loop,voices,manifest,sheet",
                   help="comma list; 'readme' rewrites captures/README.md alone ('captures' also does)")
    a = p.parse_args()
    only = set(a.only.split(","))
    pins: list = []
    if "bezel" in only:
        build_bezel(a.app)
    if "voices" in only:
        build_voices(a.app)
    if "coaches" in only:
        build_coaches(a.masters, pins, set(filter(None, a.names.split(','))))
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
