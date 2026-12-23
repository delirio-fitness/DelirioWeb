# Claims ledger

What the site may say about Delirio. **The source of truth is `src/content/`**: every product fact,
price and line of copy the pages state is typed data there, and this file does not restate it. This
file records the boundaries behind that copy, and where each is enforced, so a change to the content
layer can be checked against them. Revalidate when product behaviour, legal terms, providers or
pricing change.

## Where claims are enforced

- `src/content/content.test.ts` fails if any string in the content layer mentions SMS, WhatsApp, pose
  estimation or rep counting, streaks, nutrition tracking or a health dashboard, a "quiz", an App Store
  trial or "one per person", a discount against the standard rate, a deadline on the founding rate,
  "private by design" or "never share", or a medical or treatment claim; calls a coach a "trainer";
  or quotes a price not derived from `src/config/product.ts`.
- The landing contract (`src/landing/contract.tsx`) fails a design whose own text mentions SMS,
  WhatsApp, pose estimation, a "free trial" or switching coaches (`retired-claims`), prints a condition,
  availability note or "example" caption outside the FAQ (`no-disclaimers`), shows a dollar
  figure not derived from the price constants or omits a founding or standard price (`prices`), or
  does not render the FAQ verbatim (`faq-in-document`).
- **A claim is not excused by a note beside it.** The owner retired disclaimers and "example" captions on
  2026-12-22, so this ledger lists what must simply not be claimed, not what needs a caveat.
- Nothing automated checks images. App captures and scripted conversations are reviewed by eye; see
  `CLAUDE.md`, **Product facts come from `src/content`**.

## Boundaries

| Topic | The site may say | It must not say | Copy |
|---|---|---|---|
| Price | Delirio Plus at the founding rate, with the standard rate in a plain sentence beside it; that it renews at the same price until cancelled | A strikethrough, percent-off or "save" figure; a date or deadline on the founding rate; a price typed out anywhere but `config/product.ts` | `pricing.ts` |
| Free week | Seven free days that start at the first finished workout; no payment method; nothing to cancel; it simply ends | "Free trial" (app-store sense), that a card is needed, that it converts to a paid plan, "one per person" | `freeWeek.ts` |
| Texting | iMessage, tagged "With Delirio Plus" | SMS or WhatsApp; iMessage as part of the free week | `coachContact.ts`, `faq.ts` |
| Calls | Your coach can call you and you can call your coach, in the app | When or why the coach rings | `coachContact.ts` |
| Form feedback | The coach watches your form while you train, when you turn the camera on | Pose estimation, rep counting, a form score to trust as a measurement, injury assessment | `capabilities.ts` |
| Coaches | Two AI coaches, Reed and Iris, chosen during setup | That you can switch coach later (nor is it raised); that a coach is a person, certified, or a "trainer" | `coaches.ts`, `faq.ts` |
| Plan | A plan built by the coach, changed by asking in the chat; a cycle, so a missed day waits | Rescheduling; changes made on a call or during a workout | `capabilities.ts`, `faq.ts` |
| Features | The six capabilities, in the App Store's order | Streaks, nutrition tracking, a health dashboard, widgets, a watch app, Android, ad-hoc "quick" workouts | `capabilities.ts`, `requirements.ts` |
| Health | Strength training alongside GLP-1 medication, with medication and symptom questions sent to the prescriber | Medical, treatment, injury-diagnosis or medication claims; anything a GLP-1 will or won't do | `faq.ts` |
| Privacy | Only what the published privacy policy says, linked | "Private by design", "we never share your data" | `faq.ts` |
| Audience | A United States audience | — | — |

The owner decided the price presentation and the audience on 2026-12-01. The product facts above were
compiled from the app and backend repositories on the same day.
