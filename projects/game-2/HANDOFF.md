READY

# Duel for Rain (game-2)

One-on-one duels of timing, to win back the weather.

**How it plays:** tap to strike, press as a ring closes to parry, swipe to dodge, then choose powers and flaws for the next duel.

**In it:** 6 areas, 30 rivals with 6 bosses, 21 powers, 14 flaws, 18 skills, 30 hats, an ending and an endless Long Storm.

## Run it and test it

- Open `projects/game-2/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-2/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, three rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 23 findings: the real ones were fixed, and one came from our own staged picture. Round 2 brought two small ones, both fixed. Round 3, after some rules had changed, brought none.
- The builder's bot played the whole tour from a new save to the ending through the real buttons. That found one serious fault the reviewers had missed (a card that came back for ever), now fixed.
- Only one line of text changed after round 3.
- The later regions and the ending were seen by the builder, not reached by the reviewers.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never tried on a real phone or by ear; smoothness, touch feel and sound balance are unproven.
- An average simulated tour takes about 50 minutes and a skilled one 39. Marks, hard skies and the Long Storm carry on after it.
- On Gentle, blind pressing still beats the second rival. On Normal it wins about 4 in 10 there.
- Long Storm runs can go very long for a skilled player.

## What must not change

- The save key, `v: 1`, the ids of powers, flaws, homes and skills, and the order of rivals, goals, builds and dyes: saves refer to them.
- `hub()` must stay the only way back to camp: it calls `payOwed()` first, so no ending, gift or pick can be skipped.
- In `s.ev`, `n` is the event's name. Never use `n` for a value inside an event.
- A press acts at once, on pointer down. Never wait to see whether it becomes a swipe.
- One press for each ring: the guard drop, the wait and the uneven rhythm together stop mashing. Recheck the win table if any of them moves.
- Odds shown are the real ones, with their guarantees. Change text and numbers together.
- No real money, daily streaks, goals that count time played, loss for staying away, or faked near misses.
- Hits and blocks stay quiet; the big effect belongs to the perfect parry. Nothing starts a duel but the player.

## Notes for moving it into the app

The app allows no frames, so where a note below suggests an iframe, keep the ids and styles inside the game's own element instead. The game does not have the `window.Game` interface of `games/README.md` yet.

One HTML file: styles, markup, then one script inside a single block, so nothing is global. No libraries, images or network.

## Layout of the script, in order
1. **Rules**, from `/* SIM` to the last `/* END SIM */` (the marker appears twice). No drawing or page access; runs alone in Node. `T` and the tables (`POWERS`, `FLAWS`, `TREE`, `FOES`, `LESSON`, `GOALS`, `DYES`) hold the tuning. `stats(build, tree)` makes a player, `duel(foe, stats)` starts, `step(s, dt)` advances by 1/120 s, `press`, `swipe` and `art` are the inputs, `settle(v, s, build)` books the result. `s.ev` lists events for the page and must be emptied.
2. **Drawing** (`/* DRAWING */`, `/* SCENES`): icons, people, hats, tools, and `paint()` for the six areas. `x` is the canvas being drawn on.
3. **Save** (`/* SAVE */`): `load`, `save`. `v` is the saved progress.
4. **Sound** (`/* SOUND */`): `audio`, `tone`, `noise`, `SND`, `music`.
5. **State and fight** (`/* STATE OF PLAY */`, `/* FIGHT */`): `start`, `onEvent` (one branch per event), `finish`, `advance`, `teach` (first duel), pointer and keys.
6. **Bars and screens** (`/* HUD */`, `/* SCREENS */`): `hud`, `pause`, `hub`, `payOwed`, `SHEET`.
7. **Results, Long Storm, buttons** (`/* RESULTS */`, `/* LONG STORM */`, `/* CLICKS */`): `result`, `reveal`, `ending`, `gifts`, `ACT` (one entry per button).
8. **Picture and loop** (`/* POSES */`, `/* PICTURE */`): `animate`, `size`, `draw`, `sides`, `frame(now)`, then `boot()`.

## Saving (localStorage, always in try/catch)
- `duel-for-rain-save`: everything, with `v: 1`, including sound settings in `opt`.
- Saved at each duel's start and end and after each choice. A duel in progress is not saved.
- `owe` holds screens earned but not yet seen; `run` holds an unfinished Long Storm and its waiting gifts. `load()` repairs or drops damaged parts. The game also works with storage blocked.

## What must stop when the game is put away
There is no stop function yet; one has to be added. Call `pause()` and `save()` first, then:
- `requestAnimationFrame(frame)`: re-asks for itself for ever. Keep its id and cancel it. It drives everything, including music. `countUp` has its own short one, which ends when `countId` changes.
- `setTimeout`: reward chimes on the result card, thunder in the ending, and removing notices. All short and safe to cancel.
- Listeners on `window`: keydown, blur. On `document`: visibilitychange. On the reduced-motion media query: change. All others sit on the game's own elements and go with them.
- The audio context `ac`: `ac.suspend()` to pause, `ac.close()` to end.
- Space, Enter, arrows, WASD, J, K, E, P, M and Escape are read from the whole window. Limit them to the game.
- On return, set `last = performance.now()` before asking for a frame.

## Sound on and off in code
- `toggleMute()` flips and saves the player's choice and updates the button. Music: set `v.opt.music` and the gain of `mus`. For a temporary silence use `ac.suspend()` and `ac.resume()`, which leave the choice alone.
- `audio()` creates the context on the first touch or key. `ac` is null until then. Coming back to a visible page resumes it.

## Assumes the full window

- **31 Dec 2026: on a computer the game fills the whole window.** The old strip in the middle with scenery beside it is gone (any line below that still says so is out of date). When the window is wider than a phone, the picture is as wide as the window, play stays centred with its places carried on to both sides, and panels keep a comfortable width. Phones are unchanged.
- `size()`, `sides()` and `frame()` read `innerWidth`/`innerHeight`. Swap them for the host element's size.
- `#side`, the picture beside the game on wide screens, is `position: fixed`.
- Styles target `html, body, button, h1, h2, h3`, `:root` colours, plain ids (`c`, `top`, `ui`, `art`, `tip`, `side` and others) and short classes (`row`, `card`, `x`). Prefix or scope them. `$` is `getElementById`.
- The playfield is always 400 units wide (`vw`); height follows the shape. Safe-area insets are used at the top and bottom.
