READY

# Moon crumbs (game-1)

Topple crystal spires, carry the crumbs home and raise one little moon.

**How it plays:** tap as a ring meets a circle to topple crystal spires into each other, pick up the glowing crumbs, leave before the fog, steer and hop home past rivals, then feed the moon.

**In it:** 10 places with a keeper each, 30 moonlings, 7 upgrades, 10 hammers, 5 mounts, 8 traits, badges, an ending and a new-moon restart.

## Run it and test it

- Open `projects/game-1/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-1/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, two rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 21 findings, all real and all fixed. Round 2 brought none.
- After round 2 came changes that Gemini has not seen: keeper fights start within reach, the welcome-back card waits its turn, a shorter first hint, labels that no longer cover the player, and an ending that survives a reload and plays once per moon.
- The builder's bot played the whole game from a new save through the ending into a second moon, with every panel opened and reloads at twelve kinds of moment. Two full replays after the last fix found nothing.
- The reviewers themselves did not reach places 5 to 10 or the later keepers.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never timed or played on a real phone, and nobody has judged the sound by ear.
- Home is the heaviest screen: with all 30 moonlings, about 60 ms a frame at full sharpness on a busy computer without graphics help, 27 ms at the lowest. A slow device lowers its own sharpness, then home paints every other frame.
- Skilled players reach the ending in under 40 minutes and rarely lose to keepers they are ready for. Careless players can wait about 10 minutes between late upgrades.

## What must not change

- The save key and the meaning of its fields; add fields with a default in `sane()`.
- Shown odds come from the same numbers the rules use. Keep the guarantees: a trait within 12 spires, a rare within 5 hatches, a mythic within 15.
- No paid items, daily streaks, loss for staying away, or trips that start by themselves.
- The first trip opens in play, its fog waits for the first touch, and first taps cannot miss.
- Strikes are judged when the finger goes down, not up. Big effects are kept for big successes.
- Reduced motion, mute, and the safe button being the big one on erase.

## Notes for moving it into the app

The app allows no frames, so where a note below suggests an iframe, keep the ids and styles inside the game's own element instead. The game does not have the `window.Game` interface of `games/README.md` yet.

One file, no libraries, no network, no images. All script sits in one closure, so it adds no globals.

## Layout, top to bottom
- Page shell and styles: a stage holding one canvas, plus HTML for the top bar, moon bar, hint, home panel (dock), card and sheet. Styles use plain ids and element selectors.
- Rules: from `SIM` to `END SIM`. No drawing or page access; runs alone in Node. Tuning is in `T`, `ZONES`, `UPS`, `TOOLS`, `MOUNTS`, `EVENTS`, `GOALS`, `BADGES`. Main calls: `newMeta`, `sane`, `startRun`, `step` (fixed 1/120 s), `finish`, `winKeeper`, `buy`, `newMoon`. Rules announce what happened through `R.ev`.
- Drawing parts: `ART`. Everything draws through the variable `x`, which is swapped briefly to paint small pictures.
- Sound: `wake`, `tone`, `noise`, `SFX`.
- State and saving: `M` is the saved game, `R` the current trip, `scene` is `home` or `run`.
- Home playback, panels and sheets: `play`, `next`, `dock`, `openSheet`, `fill`.
- Input: pointer and key listeners write to `ptr`, `keys` and `want`; `input()` turns them into rule input.
- `on(e)`: turns rule events into sound and effects.
- `frame`: the loop. `draw`, `world`, `drawYard`, `drawFin`: painting.

## Saving
- One key: `moon-crumbs-save` in localStorage, with `v: 1` inside. No other keys.
- `fin` means this moon has gone home; `due` means its ending has not been shown to the last card yet, so it plays at the next start.
- `sane()` repairs anything unreadable. Reads and writes are guarded, so blocked storage only means no saving.
- Saved at trip start and end, at each purchase and each step of the home playback, about every 6 seconds, and on hide and page close.

## What must stop when the game is put away
- The frame loop: `frame` asks for the next frame itself; there is no stop switch yet. There are no timeouts or intervals.
- On the window: `keydown`, `keyup`, `blur`, `pagehide`.
- On the document: `visibilitychange`.
- On the reduced-motion media query: `change`.
- The rest are on the game's own elements and go with them.
- The audio context: close or suspend it.
- The game takes hiding from `visibilitychange` only. A host that hides it while the page stays visible must do the same: clear input, save, pause a trip by opening the menu sheet, and on return call `welcome(seconds)` after more than 60 seconds away.
- Without a pause, moonlings keep earning and a trip keeps running.

## Sound in code
- Off or on: `M.mute`, with `out.gain` at 0 or 0.55; `mute()` flips it, redraws the button and saves.
- `wake()` creates or resumes sound and must follow a tap or key. It is safe to call often.

## What assumes the full window

- **31 Dec 2026: on a computer the game fills the whole window.** The old strip in the middle with scenery beside it is gone (any line below that still says so is out of date). When the window is wider than a phone, the picture is as wide as the window, play stays centred with its places carried on to both sides, and panels keep a comfortable width. Phones are unchanged.
- `size()` and `frame` read `innerWidth` and `innerHeight`. In a smaller box, measure the box instead.
- The play column is at most 62% of the height wide. `sides()` paints a fixed, full-window backdrop when over 160 px is left beside it, and sets the class `wide` on the body.
- Touch positions: across uses the canvas edge, but down uses `clientY` as is, so tapping the moon or a moonling at home is off if the game does not start at the top of the window.
- Styles set `html` and `body` to full height with no scrolling. Arrow, space, enter and escape keys are taken for the whole window.
- Ids such as `c`, `top`, `card`, `go` and `menu` could clash with a host page.
