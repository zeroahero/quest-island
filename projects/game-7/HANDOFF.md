READY

# Bellfolk and the Hush (game-7)

Four living bells fight for you, and you choose when each one rings.

**How it plays:** the team fights by itself; tap a bell when it glows to ring its big move. Ring at the gold moment to stop a foe's wind-up, and ring two elements together to make a chord. Between fights, level up, find heroes and arrange the rows.

**In it:** 6 areas, 60 stages, 6 captains, 6 bosses, 31 heroes, 10 chords, talents, 40 goals, an ending and an endless stair.

## Run it and test it

- Open `projects/game-7/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-7/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, two rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 22 findings, all fixed. Round 2 brought one small one, also fixed.
- After round 2 came changes that Gemini has not seen: small rewards after repeated losses, reveals and the ending that survive a reload, bells that wait during the Ready beat, and keys that always fight.
- The builder's bot played the whole game twice from a new save to the ending through the real buttons, with about 50 reloads each time and every panel opened. The final version also had a short hand-driven play on a laptop size, with a pause and a reload.
- The reviewers themselves did not reach the later areas, late bosses or the ending.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never tried on a real phone or by ear. Drawing took about 27 ms a frame without graphics acceleration on a busy computer. It lowers its own sharpness when slow.
- Ordinary stages reward skill less than bosses do, and boss 5-10 varies a lot by team.
- Most heroes are found by the fourth area.
- One test run froze once after a reload, while the computer was out of memory. It did not happen again in about a hundred reloads; the cause is not proven.
- Players stuck on a boss can still wait up to about 6.5 minutes for something special.

## What must not change

- The save key, `v: 1`, the ids of heroes and chords, and the order of `GOALS`, `AREAS`, `BOSSES` and stages: saves refer to them by id or position.
- Odds shown are the real ones, with their guarantees. Change text and numbers together.
- No real money, daily streaks, goals that count time played, loss for staying away, or faked near misses.
- Big effects stay for gold interrupts, long chains and bosses; ordinary rings stay quiet. One message leads at a time.
- Stage 1-1 waits for the first tap, no fight starts by itself after another, and late taps after a fight are ignored for 0.6 seconds.
- Auto never makes chords. It is meant to be weaker than playing.
- `DIFF` was tuned by simulation against the rest of the rules. If damage, charge or costs change, tune it again.

## Notes for moving it into the app

The app allows no frames, so where a note below suggests an iframe, keep the ids and styles inside the game's own element instead. The game does not have the `window.Game` interface of `games/README.md` yet.

One HTML file: styles, markup, then one script inside a single block with `'use strict'`, so nothing is global. No libraries, images or network.

## Layout of the script, in order
1. **Rules**, from `/* SIM` to `/* END SIM */`. No drawing or page access; runs alone in Node. `T` and the tables (`HEROES`, `CHORDS`, `TALENTS`, `FOES`, `CAPS`, `BOSSES`, `AREAS`, `GOALS`) hold the tuning. `DIFF` is one difficulty number for each stage. `battle(P, spec, opt)` starts a fight, `step(B, 1/60)` advances it, `ring(B, i, foeId)` is the player's one move. `B.ev` is the list of events the page turns into effects, and it must be emptied. `settle` pays a stage, `settleFloor` a floor of the endless stair, `loadSave` checks a loaded save.
2. **Art** (`ART:`): `hero`, `foe`, `SCENE` (one scene for each area). `g` is the canvas being drawn on; put it back after borrowing it.
3. **Sound** (`SOUND`): `wake`, `tone`, `bell`, `puff`, `music`.
4. **State and layout** (`STATE`, `LAYOUT`): load, `save`, portraits, `fit`, `backdrop`. `P` is the save, `B` the fight, `run` the endless climb, `mode` is `camp`, `fight` or `boon`.
5. **Particles, hints and fight** (`PARTICLES`, `HINTS`, `FIGHT`): numbers, the leading message, `begin`, `onEv` (one branch for each event), `finish`.
6. **Panels** (`PANEL`, `SHEETS`, `REVEALS`): camp buttons, side scenery, `openSheet`/`closeSheet`, and the reveal queue (`queue`, `cur`, `nextShow`, `endShow`).
7. **Input, field and loop** (`INPUT`, `DRAW THE FIELD`, `LOOP`, `START`): `tick(dt)` and `frame(now)`.

## Saving (localStorage, always in try/catch)
- One key, `bellfolk-hush-save`, with `v: 1`. It holds progress, sound, speed and auto.
- Saved after every fight, purchase, reward and reveal, when hidden and on page close. Works with storage blocked.
- `pend` keeps reveals not yet seen, the ending included, so a reload shows each of them once.
- A fight or a stair climb in progress is not saved. Rewards from finished floors are.
- `last` is the time of the last save. At the next opening it pays practice notes for up to 8 hours away.

## What must stop when the game is put away
There is no stop function yet; one has to be added. If `mode` is `fight`, call `openSheet('menu')` first so the player returns to a paused fight, then `save()`, then:
- `requestAnimationFrame(frame)`: re-asks for itself for ever. Keep its id and cancel it. It drives everything, including music.
- The `setTimeout(nextShow, 650)` after a fight. Safe to cancel: call `nextShow()` when the game comes back, since the queue is kept.
- Listeners on `window`: keydown, blur, pagehide. On `document`: visibilitychange. All others sit on the game's own elements and go with them.
- The audio context `AC`: `AC.suspend()` to pause, `AC.close()` to end. If closed, set `AC` and `nbuf` to null.
- Keys 1 to 4, A, P, Space, Escape, Tab and arrows are read from the whole window. Limit them to the game.
- Away pay is worked out only when the script starts. Bringing the game back without a reload pays nothing.

## Sound on and off in code
- `toggleSnd()` switches, updates the button and saves the player's choice. `P.snd` is 1 or 0. For a temporary silence use `AC.suspend()` and `AC.resume()`.
- `wake()` creates the context on the first touch or key. `AC` is null until then. Coming back to a visible page resumes it.

## Assumes the full window

- **31 Dec 2026: on a computer the game fills the whole window.** The old strip in the middle with scenery beside it is gone (any line below that still says so is out of date). When the window is wider than a phone, the picture is as wide as the window, play stays centred with its places carried on to both sides, and panels keep a comfortable width. Phones are unchanged.
- `fit()`, `sides()` and `drawShow()` read `innerWidth`/`innerHeight`. Swap them for the host element's size.
- `#side` is `position: fixed` and sits behind the game as a sibling of `#app`; everything else is inside `#app`.
- Styles target `html, body`, `button`, `svg`, `:root` variables, plain ids (`c`, `top`, `res`, `bar`, `sheet`, `show`, `go`, `nav`, `menu` and others) and short classes (`card`, `row`, `grid`, `it`, `x`, `body`, `big`). These may clash: put them all under `#app`. `$` is `getElementById`.
- Two styles use media queries on the window's height and on reduced motion.
- The field is always 400 units wide; height follows the shape. Safe-area insets are used at the top and bottom.
