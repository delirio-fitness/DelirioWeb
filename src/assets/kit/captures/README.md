# App captures

Real captures of the Delirio iOS app (dark mode; the app is dark-only), converted to WebP at
400 and 800 px wide from 1206x2622 PNGs. Built by
`scripts/assets/build_kit.py` (cwebp `-quiet -q 80 -m 6 -sharp_yuv -resize -resize <width> 0`).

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
| `home-reed-{400,800}.webp` | `captureHomeReed` | `screenshots/work-2026-11/captures/sim-home-reed.png` | 2026-11-20 | simulator capture (real 9:41 status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | reed |
| `home-iris-{400,800}.webp` | `captureHomeIris` | `screenshots/work-2026-11/captures/sim-home-iris.png` | 2026-11-20 | simulator capture (real 9:41 status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | iris |
| `program-push-reed-{400,800}.webp` | `captureProgramPushReed` | `screenshots/work-2026-11/captures/sim-program-push-reed.png` | 2026-11-20 | simulator capture (real 9:41 status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | reed |
| `program-full-body-iris-{400,800}.webp` | `captureProgramFullBodyIris` | `screenshots/work-2026-11/captures/sim-program-fullbodyA-iris.png` | 2026-11-20 | simulator capture (real 9:41 status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | iris |
| `plan-overview-iris-{400,800}.webp` | `capturePlanOverviewIris` | `screenshots/work-2026-11/captures/preview-program-reveal-overview-iris.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | iris |
| `plan-kickoff-reed-{400,800}.webp` | `capturePlanKickoffReed` | `screenshots/work-2026-11/captures/preview-program-reveal-kickoff-reed.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | reed |
| `workout-set-reed-camera-{400,800}.webp` | `captureWorkoutSetReedCamera` | `screenshots/work-2026-11/captures/preview-workout-active-set-coach-talking-reed.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | reed |
| `workout-set-reed-reverse-fly-{400,800}.webp` | `captureWorkoutSetReedReverseFly` | `screenshots/work-2026-11/captures/preview-workout-active-set-female-reed.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | reed |
| `workout-set-iris-{400,800}.webp` | `captureWorkoutSetIris` | `screenshots/work-2026-11/captures/sim-workout-active-set-iris.png` | 2026-11-20 | simulator capture (real 9:41 status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | iris |
| `rest-reed-{400,800}.webp` | `captureRestReed` | `screenshots/work-2026-11/captures/preview-workout-rest-target-reed.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | reed |
| `rest-iris-{400,800}.webp` | `captureRestIris` | `screenshots/work-2026-11/captures/sim-workout-rest-iris.png` | 2026-11-20 | simulator capture (real 9:41 status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | iris |
| `workout-call-iris-{400,800}.webp` | `captureWorkoutCallIris` | `screenshots/work-2026-11/captures/sim-workout-incall-chat-iris-3.png` | 2026-11-20 | simulator capture (real 9:41 status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | iris |
| `journal-logged-{400,800}.webp` | `captureJournalLogged` | `screenshots/work-2026-11/captures/preview-journal-logged-lb.png` | 2026-11-21 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-21) | - |
| `log-recap-{400,800}.webp` | `captureLogRecap` | `screenshots/work-2026-11/captures/preview-log-recap-lb.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | - |
| `results-records-{400,800}.webp` | `captureResultsRecords` | `screenshots/work-2026-11/captures/preview-results-two-records.png` | 2026-11-21 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-21) | - |
| `exercise-history-iris-{400,800}.webp` | `captureExerciseHistoryIris` | `screenshots/work-2026-11/captures/sim-exercise-history-bench-iris.png` | 2026-11-20 | simulator capture (real 9:41 status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | iris |
| `chat-iris-reschedule-{400,800}.webp` | `captureChatIrisReschedule` | `screenshots/work-2026-11/captures/preview-chat-iris-reschedule.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | iris |
| `chat-reed-form-{400,800}.webp` | `captureChatReedForm` | `screenshots/work-2026-11/captures/preview-chat-reed-form.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | reed |
| `chat-reed-progress-{400,800}.webp` | `captureChatReedProgress` | `screenshots/work-2026-11/captures/preview-chat-reed-progress.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | reed |
| `call-reed-{400,800}.webp` | `captureCallReed` | `screenshots/work-2026-11/captures/preview-coach-call-reed.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | reed |
| `check-in-form-{400,800}.webp` | `captureCheckInForm` | `screenshots/work-2026-11/captures/preview-checkin-form.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | - |
| `check-in-review-reed-{400,800}.webp` | `captureCheckInReviewReed` | `screenshots/work-2026-11/captures/preview-checkin-detail-review-reed.png` | 2026-11-20 | SwiftUI preview render (no status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | reed |
| `profile-iris-{400,800}.webp` | `captureProfileIris` | `screenshots/work-2026-11/captures/sim-profile-iris.png` | 2026-11-20 | simulator capture (real 9:41 status bar) | 2.4.0 (development build, 2026-11-20, the day 2.4.0 was submitted) | iris |
| `imessage-iris-{400,800}.webp` | `captureIMessageIris` | catalog `screenshot_imessage-coach-thread_v1` (pinned in `.delirio-assets.lock`) | before 2026-08-14 (imported) | real device capture of Apple's Messages app, light mode, real 4:52 status bar | n/a (Messages, not the app) | iris |

The iMessage capture is the only light-mode image here and the only one from the catalog. It shows
Apple's own UI, a generic Memoji avatar for "Iris" rather than her catalog art, and an "Edited"
marker on one bubble.
