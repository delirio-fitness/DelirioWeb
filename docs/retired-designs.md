# Retired landing designs

The landing page's design is `sticker`. These four were complete, working designs of the same page and
are no longer in the build; git keeps all of them. Read this before starting a new design: each has
parts worth taking. A stale `?v=` link to any of them opens `sticker`.

| id | Retired | Phone length (390x844) | Last present in |
|---|---|---|---|
| `duo` | 2026-12-23 | 8.3 screens | branch `archive/duo-and-sheet` (`0348a18a`) |
| `sheet` | 2026-12-23 | 5.0 screens | branch `archive/duo-and-sheet` (`0348a18a`) |
| `screen` | 2026-12-22 | 23.0 screens | `004314db`, the parent of `18269004` |
| `thread` | 2026-12-22 | 25.4 screens | `004314db`, the parent of `18269004` |

`sticker` was 10.2 screens when it was chosen.

## `duo`

**Idea.** One coach hosts the page and says every headline in their own voice. Tapping the other coach
hands the whole page over: colour, shapes, lettering, app screens, lines and recorded voice.

**Worth reusing** (in `src/variants/duo/`):
- The handover itself, `handover.ts`: one state change inside a view transition that floods out of the
  tapped button, a circle for Iris and a slab for Reed.
- `passTapsThrough` in the same file. During a view transition the browser gives every tap to the root
  element, so quick back-and-forth taps are lost; this ends the transition and passes the tap on. Any
  use of view transitions here needs it.
- The coaches' lines in `copy.ts`: the same facts said by each coach, in pairs of equal length.

**Verdict.** 2026-12-23: `sticker` chosen ("Let's move forward with the sticker design"). No criticism
of `duo` was given.

![duo on a phone: Iris's page above, Reed's below](./retired-designs/duo.webp)

## `sheet`

**Idea.** The whole product as one very short sheet of stickers on a yellow backing. The stickers peel,
and can be picked up and thrown.

**Worth reusing** (in `src/variants/sheet/`):
- Draggable stickers, `useStickers.ts`, which leaves vertical scrolling to the browser, and their
  landing rule, `restingPlace` in `board.ts`: a thrown sticker lands at the nearest place that covers
  nothing a visitor reads or taps. `board.test.ts` tests it.
- The two prices as weight plates on a bar.
- The incoming call you can answer: it plays Reed's recorded line and runs a call timer (`parts.tsx`).

**Verdict.** 2026-12-23: `sticker` chosen, as above. No criticism of `sheet` was given.

![sheet on a phone](./retired-designs/sheet.webp)

## `screen`

**Idea.** Dark like the app and led by large real app screens. Numbered pins on each screen, and a list
beside it, named what the visitor was looking at.

**Worth reusing.** Naming things on the app's screens, which the owner singled out as the part to keep.
It became `Callout` (`src/landing/Callout.tsx`), which `sticker` uses.

**Verdict.** 2026-12-22, of `screen` and `thread` together: "devoid of personality and engagement".

## `thread`

**Idea.** The product told as one week of messages and calls with a coach. App screens opened out of the
conversation where the story reached them.

**Worth reusing.** The scripted week in `src/variants/thread/copy.ts`; its header comment shows how each
line was checked against the app and the captures. The conversation as a device lives on as
`MessagesThread` (`src/landing/MessagesThread.tsx`).

**Verdict.** 2026-12-22, as for `screen`.

## To look at one

From the repository root. This makes a separate checkout and leaves yours alone:

```
git fetch origin
git worktree add --detach ../DelirioWeb-duo-sheet origin/archive/duo-and-sheet    # duo and sheet
git worktree add --detach ../DelirioWeb-screen-thread 004314db                    # screen and thread
cd ../DelirioWeb-duo-sheet        # or ../DelirioWeb-screen-thread
npm ci && npm run dev             # then http://localhost:3000/?v=duo (or sheet, screen, thread)
```

Remove it afterwards with `git worktree remove ../DelirioWeb-duo-sheet`.

## To bring one back as a variant

```
git checkout origin/archive/duo-and-sheet -- src/variants/duo
git checkout origin/archive/duo-and-sheet -- src/variants/sheet src/landing/VoiceButton.tsx src/landing/VoiceButton.test.tsx
git checkout 004314db -- src/variants/screen      # or src/variants/thread
```

Then register it as in `CLAUDE.md`, **To add a design**, and take its id out of the two `RETIRED` lists
(`experiment.test.ts`, `Landing.test.tsx`). Rehearsed for `duo` and `sheet` on 2026-12-23: tests, build and
`test:seo` passed.

- `duo` needs nothing else.
- `sheet` needs the older `VoiceButton`, which could show its own content; check for later changes to
  that file first.
- `screen` and `thread` will not compile as they were. They print fields the content layer dropped on
  2026-12-22 (conditions, availability notes, FAQ categories), and those captions now fail the landing
  contract. Expect to rewrite their sections, not to restore them.
