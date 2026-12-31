READY

Where it stands on 31 December 2026: finished, tested to its ending, reviewed twice (gemini-review/game-15), and its fixes are in. It is made for the feed: a thumb that goes straight up or down does nothing in here, so it can always leave.

# Half Past Cheese (game-15)

A mouse family moves into a broken clock.

Called Mouse O’Clock until 31 December 2026; another game has that name. The saves keep their old keys (`mouse-oclock-save-1`, `mouse-oclock-options`) on purpose, so nobody loses progress: do not rename them.

## Run it and test it

- Open `projects/game-15/game/index.html` in a browser.
- `node projects/game-15/test/check.mjs`: page rules, every small game at three levels, one whole game in the rules.
- `node projects/game-15/test/balance.mjs 20`: whole games by five kinds of player. Its minutes are an estimate: game time plus guessed time for reading and walking.

## Who has looked at it

- Gemini, round 1: three reviewers (code, playing it, looks), 21 findings on the version before the change for the feed. All real ones fixed.
- Gemini, round 2, on the fixes: nearly all hold. 8 findings, all answered since, but nobody has looked at those last changes except the builder.
- Not settled: in the reviewer's browser the first tap on a baby name (and once on the cross) often did nothing. It worked every time here, also with the reviewer's own tool and steps (6 of 6). As a safeguard a press on a button now counts when the finger lifts, even if the browser sends no click. Try it on a real phone.
- The builder: pictures of the screens, bots in Node, and bots in a browser. No person has played it.
- Browser bots pressed the real buttons and drew the real gestures, with the clock sped up and reloads at awkward moments: see the numbers below.
- Checked too: storage blocked, damaged and old saves, reduced motion, the first steps with the keyboard, hiding and showing the page.

- After the change for the feed, by browser bots with reloads: 390 x 844 from a new save to the ending on day 14; 360 x 640 with faked edges (50 above, 140 below) to the ending on day 13. No page errors.
- In a private copy of the feed, with `still: () => true`: 84 swipes up from 28 screens (house, pages, cards, every small game, the night, the ending). All 84 left at once, and no small game had moved on or counted a mistake. `tests/every.mjs` passed there for phone, small, life and wander-phone.
- Laptop, 1280 x 800, mouse: a second family from day 2 to its own ending on day 10, no page errors.
- Before that change: three days after the ending on a laptop, and all of it on phone size to day 16.
- All five endings were set up by hand and looked at in pictures.
- In Node (6 games each), time to the ending: average player 46 minutes (41 to 50), skilled 46, one who only works 55, careless 103, one who stays home and buys everything 117. All 30 games ended. Longest average wait between rewards of any kind: about 2 to 2.5 minutes.
- Drawing took about 7 ms a frame at 390 x 844 (pixel ratio 1) without graphics acceleration, on the opening floors.

## What is still weak

- Never on a real phone and never by ear.
- How hard the small games feel is tuned with bots, not hands. Average bots get nearly three stars most of the time, so it may be too kind.
- People who spend everything on furniture take about twice as long to the ending. That is their choice, but it is long.
- One who only works ends with crumbs to spare.
- Furnishings may overlap when a room is full. They can be dragged apart.
- On 360 x 640 with a tall chat box only about one and a half floors show at once, and tall cards and long lists turn sideways in leaves.

## What must not change

- Nothing answers to a thumb that goes up or down, and nothing scrolls. Everything is a tap, a hold or a sideways slide. A `pointercancel` soon after a press undoes that press (`snapT`, `backT`).
- No written instructions before play. A drawn thumb shows the move (`showTap`, `showSlide`), and words come only after six seconds without a touch.
- The save key and `v: 1`; the ids of furnishings, lost things, neighbours and traits; the order of `HOURS`, `VIS`, `FAMS`, `MOM` and `PICS`.
- `fin`: 1 means the ending is still to be shown, 2 means it was seen. A reload during the ending plays it again.
- Effects shown on cards are made from the same data the rules read (`effect`, `effWords`, `oddsKeep`). Change the data, not the words.
- No streaks, no goals that count time, nothing decays while away.

## Notes for moving it into the app

One HTML file: styles, markup, one script inside a single closed function.

1. **Rules**: data (`10`), small games (`TK`: init, down, move, up, step, q), the house (`fresh`, `repair`, `endShift`, `momentDone`, `mendDone`, `nextDay`, `nextFam` ...).
2. **Drawing**: ink helpers, mice, neighbours, furnishings (`AR`), rooms, the small games (`TD`).
3. **Sound**: `wake`, `SND`, `music`.
4. **The game around it**: people, pointer, keys, `startTasks`, cards (`sheet`), pages (`PG`), night, ending (`finale`), `drawWorld`, `tick`.

- In the feed’s `own.js`: `still: () => true`, so that a flick anywhere changes games at any moment.
- For the feed: `save()`, `pause()`, `resume()`, the flag `muted`, `setMute(v)`, and `state()` (day, hours mended, crumbs, the child’s name and age, family, season, mode). Sound button `#mute`. Panels: `#sheet`, `#page`, `#over`.
- Saved in `localStorage`: `mouse-oclock-save-1` (progress) and `mouse-oclock-options` (mute).
- `pause()` saves, stops the loop and suspends the sound; `resume()` starts them again. A `setInterval` saves every 6 seconds and does nothing while paused. Timers in the game run on the loop, so they stop with it.
- Listeners on `window`: keydown, keyup, resize, pagehide. On `document`: visibilitychange. The rest sit on the game’s own elements.
- Safe edges are read from `#probe` on every resize, and by CSS through `--safeT` and `--safeB`.
- A reload loses at most the shift or moment being played; its hours are only spent at the end.
