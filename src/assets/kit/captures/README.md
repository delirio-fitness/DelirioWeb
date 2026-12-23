# App captures

Real captures of the Delirio iOS app (dark mode; the app is dark-only), converted to WebP at
400 and 800 px wide from 1206x2622 PNGs. Built by
`scripts/assets/build_kit.py` (cwebp `-quiet -q 80 -m 6 -sharp_yuv -resize <width> 0`).

**These are not catalog assets** (CLAUDE.md: app screenshots are not catalog assets in this repo),
so the lockfile does not track them and `delirio-assets check` will never say they are out of date.
This table is their only record. Sources are in the DelirioApp repo (gitignored work directory),
whose own `README.md` says how each file was produced:
`/Users/amiralsad/Projects/DelirioApp/screenshots/work-2026-12-captures/`.

- **simulator capture**: taken from the iOS simulator (iPhone 17, iOS 27.2) on a debug profile's
  seeded data, with a clean 9:41 status bar baked in. Where a coach speaks, the words are the live
  staging coach's.
- **preview render**: a SwiftUI preview rendered with fixture data (the ui-snapshots pipeline).
  The render has no status bar, so `build_kit.py` draws the 9:41 one the app repo's own
  `scripts/snapshot-gallery.py` puts on its framed snapshots. Nothing else in the image is touched.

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
| `home-reed-{400,800}.webp` | `captureHomeReed` | `screenshots/work-2026-12-captures/sim-home-reed.png` | 2026-12-02 | simulator capture (real 9:41 status bar) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `home-iris-{400,800}.webp` | `captureHomeIris` | `screenshots/work-2026-12-captures/sim-home-iris.png` | 2026-12-02 | simulator capture (real 9:41 status bar) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `program-push-reed-{400,800}.webp` | `captureProgramPushReed` | `screenshots/work-2026-12-captures/sim-program-push-reed.png` | 2026-12-02 | simulator capture (real 9:41 status bar) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `program-full-body-iris-{400,800}.webp` | `captureProgramFullBodyIris` | `screenshots/work-2026-12-captures/sim-program-fullbodyA-iris.png` | 2026-12-02 | simulator capture (real 9:41 status bar) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `plan-overview-iris-{400,800}.webp` | `capturePlanOverviewIris` | `screenshots/work-2026-12-captures/preview-program-reveal-overview-iris.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `plan-kickoff-reed-{400,800}.webp` | `capturePlanKickoffReed` | `screenshots/work-2026-12-captures/preview-program-reveal-kickoff-reed.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `workout-set-reed-camera-{400,800}.webp` | `captureWorkoutSetReedCamera` | `screenshots/work-2026-12-captures/preview-workout-active-set-coach-talking-reed.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `workout-set-reed-reverse-fly-{400,800}.webp` | `captureWorkoutSetReedReverseFly` | `screenshots/work-2026-12-captures/preview-workout-active-set-female-reed.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `workout-set-iris-{400,800}.webp` | `captureWorkoutSetIris` | `screenshots/work-2026-12-captures/sim-workout-active-set-iris.png` | 2026-12-02 | simulator capture (real 9:41 status bar) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `rest-reed-{400,800}.webp` | `captureRestReed` | `screenshots/work-2026-12-captures/preview-workout-rest-target-reed.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `rest-iris-{400,800}.webp` | `captureRestIris` | `screenshots/work-2026-12-captures/sim-workout-rest-iris.png` | 2026-12-02 | simulator capture (real 9:41 status bar) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `workout-call-iris-{400,800}.webp` | `captureWorkoutCallIris` | `screenshots/work-2026-12-captures/sim-workout-incall-chat-iris.png` | 2026-12-02 | simulator capture (real 9:41 status bar) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `workout-call-logged-iris-{400,800}.webp` | `captureWorkoutCallLoggedIris` | `screenshots/work-2026-12-captures/sim-workout-incall-logged-iris.png` | 2026-12-02 | simulator capture (real 9:41 status bar) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `workout-call-voice-log-reed-{400,800}.webp` | `captureWorkoutCallVoiceLogReed` | `screenshots/work-2026-12-captures/preview-workout-incall-voice-log-reed.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `journal-logged-{400,800}.webp` | `captureJournalLogged` | `screenshots/work-2026-12-captures/preview-journal-logged-lb.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `log-recap-{400,800}.webp` | `captureLogRecap` | `screenshots/work-2026-12-captures/preview-log-recap-lb.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `log-recap-short-{400,800}.webp` | `captureLogRecapShort` | `screenshots/work-2026-12-captures/preview-log-recap-short-lb.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `results-records-{400,800}.webp` | `captureResultsRecords` | `screenshots/work-2026-12-captures/preview-results-two-records.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `exercise-history-iris-{400,800}.webp` | `captureExerciseHistoryIris` | `screenshots/work-2026-12-captures/sim-exercise-history-bench-iris.png` | 2026-12-02 | simulator capture (real 9:41 status bar) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `call-reed-{400,800}.webp` | `captureCallReed` | `screenshots/work-2026-12-captures/preview-coach-call-reed.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `check-in-form-{400,800}.webp` | `captureCheckInForm` | `screenshots/work-2026-12-captures/preview-checkin-form.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | - |
| `check-in-note-reed-{400,800}.webp` | `captureCheckInNoteReed` | `screenshots/work-2026-12-captures/preview-checkin-note.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `check-in-review-reed-{400,800}.webp` | `captureCheckInReviewReed` | `screenshots/work-2026-12-captures/preview-checkin-detail-review-reed.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `profile-iris-{400,800}.webp` | `captureProfileIris` | `screenshots/work-2026-12-captures/sim-profile-iris.png` | 2026-12-02 | simulator capture (real 9:41 status bar) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `chat-iris-swap-{400,800}.webp` | `captureChatIrisSwap` | `screenshots/work-2026-12-captures/preview-chat-iris-swap.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `chat-iris-logged-{400,800}.webp` | `captureChatIrisLogged` | `screenshots/work-2026-12-captures/preview-chat-iris-logged.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `chat-iris-missed-{400,800}.webp` | `captureChatIrisMissed` | `screenshots/work-2026-12-captures/preview-chat-iris-missed.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | iris |
| `chat-reed-shorten-{400,800}.webp` | `captureChatReedShorten` | `screenshots/work-2026-12-captures/preview-chat-reed-shorten.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `chat-reed-logged-{400,800}.webp` | `captureChatReedLogged` | `screenshots/work-2026-12-captures/preview-chat-reed-logged.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `chat-reed-next-{400,800}.webp` | `captureChatReedNext` | `screenshots/work-2026-12-captures/preview-chat-reed-next.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | reed |
| `coach-picker-{400,800}.webp` | `captureCoachPicker` | `screenshots/work-2026-12-captures/preview-pickcoach-selection.png` | 2026-12-02 | SwiftUI preview render (9:41 status bar added here) | 2.6.0 (build 27), Debug build of DelirioApp PR #429 | - |

The product loop (`video/loop-workout-set-iris.*`) is cut from `screenshots/work-2026-12-captures/video/takes/dec-workout-cfr.mp4`, the
same day and build: 12.1 s to 21.8 s, one whole rep cycle,
silent.

Not in the kit: the December session-detail and profile-session captures (a "Form Score" again),
and the November iMessage thread (catalog `screenshot_imessage-coach-thread_v1`; the coach
discussing a user's shoulder) and chat renders removed after the claims audit of 2026-12-01
(rescheduling, a workout streak, the coach guessing at the cause of back pain). There is no
iMessage capture: `MessagesThread` (src/landing) draws a conversation inside the phone frame.
