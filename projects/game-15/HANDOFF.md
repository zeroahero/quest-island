NOT READY

Where it stands on 31 December 2026: finished by its builder and tested to its ending. Left to do: an outside review and its fixes. Gemini has been sent nothing yet.

# Mouse O’Clock (game-15)

A mouse family moves into a broken clock.

## Run it and test it

- Open `projects/game-15/game/index.html` in a browser.
- `node projects/game-15/test/check.mjs`: page rules, every small game at three levels, one whole game in the rules.
- `node projects/game-15/test/balance.mjs 20`: whole games by five kinds of player. Its minutes are an estimate: game time plus guessed time for reading and walking.

## Who has looked at it

- Only the builder so far: pictures of the screens, bots in Node, and bots in a browser. No other reviewer yet, and no person has played it.
- Browser bots pressed the real buttons and drew the real gestures, with the clock sped up and reloads at awkward moments: see the numbers below.
- Checked too: storage blocked, damaged and old saves, reduced motion, the first steps with the keyboard, hiding and showing the page.

- Phone size, 390 x 844: from a new save to the ending on day 16, in three sittings, 16 reloads, no page errors, nothing lost beyond the task in hand. An earlier copy ended on day 14.
- 360 x 640 with faked edges (50 above, 140 below): from day 1 to hour 8. Not to the ending.
- Laptop, 1280 x 800, mouse: three days after the ending, and a second family from hour 0 to hour 8. The first family was not played through at this size, and no second family was played to its ending in a browser.
- All five endings were set up by hand and looked at in pictures.
- In Node (20 games each), time to the ending: average player 42 minutes (37 to 49), skilled 46, one who only works 52, careless 81, one who stays home and buys everything 114. Every one of the 100 games ended. Longest average wait between rewards of any kind: about 2 to 2.5 minutes.
- Drawing took about 7 ms a frame at 390 x 844 (pixel ratio 1) without graphics acceleration, on the opening floors.

## What is still weak

- Never on a real phone and never by ear.
- How hard the small games feel is tuned with bots, not hands. Average bots get nearly three stars most of the time, so it may be too kind.
- People who spend everything on furniture take about twice as long to the ending. That is their choice, but it is long.
- One who only works ends with crumbs to spare.
- Furnishings may overlap when a room is full. They can be dragged apart.
- On 360 x 640 with a tall chat box only about one and a half floors show at once, and tall cards scroll.
- By keyboard the drawing games (join the dots, polish, fit the wheels) are slow.

## What must not change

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

- For the feed: `save()`, `pause()`, `resume()`, the flag `muted`, `setMute(v)`, and `state()` (day, hours mended, crumbs, the child’s name and age, family, season, mode). Sound button `#mute`. Panels: `#sheet`, `#page`, `#over`.
- Saved in `localStorage`: `mouse-oclock-save-1` (progress) and `mouse-oclock-options` (mute).
- `pause()` saves, stops the loop and suspends the sound; `resume()` starts them again. A `setInterval` saves every 6 seconds and does nothing while paused. Timers in the game run on the loop, so they stop with it.
- Listeners on `window`: keydown, keyup, resize, pagehide. On `document`: visibilitychange. The rest sit on the game’s own elements.
- Safe edges are read from `#probe` on every resize, and by CSS through `--safeT` and `--safeB`.
- A reload loses at most the shift or moment being played; its hours are only spent at the end.
