READY

# Hollowlight Camp (game-9)

Keep one fire alive through six nights in a dark wood.

**How it plays:** by day, chop wood, explore, rescue campers and build; by night, feed the fire and aim a lantern at what comes out of the dark. A trip is six nights, and it is saved at every dawn.

**In it:** 6 areas, 11 buildings, 10 friends, 6 roles, 18 dawn gifts, 24 keepsakes, 7 creatures, 3 bosses and the Hush, 5 trails, lasting upgrades, a true ending and an endless Long night.

## Run it and test it

- Open `projects/game-9/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-9/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, three rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 19 findings, all fixed. Rounds 2 and 3 brought none. Round 3 looked at this exact version.
- The builder's bot played from a new save to the true ending and on to day 9 of the Long night, on a phone and a laptop size, with about 20 reloads each and no errors at the end. An earlier run had found that a won boss piece could be lost when the page was cut off; that is fixed. The first trail was tuned once more after those runs. Not every upgrade, role and friend was tapped.
- The reviewers themselves did not get past the second dawn.
- Two tiny ideas from round 3 were left: after fainting, the camper is moved a few steps on the first frame; and the Upgrades page has a button with the same name as a tab.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never tried on a real phone or by ear. Night drawing took 7 to 14 ms a frame at phone size without graphics acceleration, and 20 to 33 ms at 1280 by 800, where sharpness then drops by itself.
- Average players win a first trip far more often than planned (about 96%), though the fire usually goes out once on the last night.
- After a reload that shows the cabin, the results page of that trip is not shown again. Its sparks are paid.
- A page cut off without warning can lose up to 20 s of walking and gathering.

## What must not change

- The save key, `v: 1`, the ids of friends, buildings, gifts, roles, upgrades, creatures and goals, and the order of keepsakes, woods and trails: saves refer to them. New goals go at the end.
- Rules and pictures stay apart: `step` never touches the page.
- The Hush never takes a heart. Its note in the book says so.
- Odds shown are the real ones, with their guarantees. Change text and numbers together.
- Nothing is paid for ending a trip at once, and the early-night bonus is paid only at dawn.
- No real money, daily streaks, goals that count time played, loss for staying away, or faked near misses. Every dawn stays a good place to stop.
- Big effects stay for rescues, bosses and close dawns.

## Notes for moving it into the app

The app allows no frames, so where a note below suggests an iframe, keep the ids and styles inside the game's own element instead. The game does not have the `window.Game` interface of `games/README.md` yet.

One HTML file: styles, markup, then one script inside a single block `{ }`. Its `const`, `let` and functions are not meant to be shared, but plain functions in such a block do become global names (`step`, `draw`, `size`, `save`, `load`, `hud`). Wrap the script in a function first. No libraries, images or network.

## Layout of the script, in order
1. **Rules**, from `/* SIM` to `/* END SIM */`. No drawing or page access; runs alone in Node. `T` and the tables hold the tuning, `EZ` the help before the first win, `TLV` how hard each trail is. `newSave()` makes progress, `newRun(S, seed, long)` a trip, `step(s, x, y, dt)` advances by 1/60 s. `s.m` is the progress `S`; `s.ev` is the list of events the page turns into effects, and it must be emptied.
2. **Art**: `x` is the canvas being drawn on. `put`, `putW`, `pose`, `disc` and `glow` keep ready pictures at screen size in `EC`.
3. **Sound**: `A`, with `start`, `stop`, `fx`, `mute`, `tick`.
4. **Save**: `KEY`, `load`, `save`, `revive` (checks a saved trip).
5. **Size, ground tiles, effects**: `size`, `ground`, `tile`, notices (`toast`), cards (`reveal`), titles (`ban`).
6. **Events**: `EVT`, one entry per event.
7. **The picture**: `draw(dt)`.
8. **Top bar and input**: `hud`, drag, keys, `input()`.
9. **Panels**: `sheet`/`shut`, dawn gift, pause, results, `ending`, cabin, book.
10. **The loop**: `update(dt)`, `fxTick(dt)`, `frame(now)`, then the opening lines that load and begin.

## Saving (localStorage, always in try/catch)
- `hollowlight-camp-v1` holds progress `S` (with `v: 1`), the sound choice and the current trip.
- Saved every 20 s of play, at once after a find, rescue, building, fire level or goal, at dawn, in the cabin, on pause, when hidden and on page close. The game also works with storage blocked.
- `S.fin` stays set until the last page of the ending is closed; `begin()` plays the ending again if it is set.

## What must stop when the game is put away
There is no stop function yet; one has to be added. Call `save()` first, then:
- `requestAnimationFrame(frame)`: re-asks for itself for ever. Keep its id and cancel it. It drives everything, including music.
- `setTimeout` for the dawn panel (0.45 or 1.3 s), the results (0 to 1.7 s), a boss title and a line of night speech. The first two must open when the game returns: if `s.mode` is `gift` call `openGift()`; if it is `over` or `won`, the sparks are already paid, so call `begin()` after setting `s = null`.
- Listeners on `window`: keydown, keyup, blur, pagehide. On `document`: visibilitychange. All others sit on the game's own elements and go with them.
- The audio: `A.stop()` pauses it, and `A.start()` resumes. There is no close; add one if the game is removed for good.
- Arrow keys, WASD and Space are captured for the whole window. Limit them to the game.

## Sound on and off in code
- Set `S.mute` to 1 or 0, then call `A.mute()` and `sndIcon()`. `save()` then stores it as the player's own choice, so for a temporary silence use `A.stop()` and `A.start()`.
- The audio context is made on the first touch or key.

## Assumes the full window
- `size()` reads `innerWidth` and `innerHeight`. Swap them for the host element's size. Wider than 0.62 of the height shows more wood; wider than 620 puts the class `wide` on `#stage` for side panels.
- Styles target `html, body`, bare `button`, `h1` to `h3`, and plain ids and classes (`c`, `hud`, `fire`, `sheet`, `goal`, `card`, `row`), which may clash. Put them under one parent. `$` is `getElementById`.
- `draw` keeps finished pictures for one size only and drops them when the size changes.
- Safe-area insets are used at the top and bottom.
