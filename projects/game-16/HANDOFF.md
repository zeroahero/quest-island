NOT READY

Where it stands on 31 December 2026: finished by its builder, who was stopped during last touches. The newest change makes two orders easier (one flip instead of two, `l6` and `n5`) and has not been replayed. Left to do: run the checks and one full bot play, then an outside review. Gemini has been sent nothing yet.

# Flop Works (game-16)

Brave rag dolls test your silly inventions.

**How it plays:** drag, swing and drop floppy volunteers, tap inventions to set them off, and hold empty space to make somebody in the air tuck and spin. Three judges mark the spin, the height and the mess.

**In it:** 8 rooms with their own rules, 32 inventions, 70 test orders, 37 pages in the flop book, 11 volunteers, 17 hats, 6 kinds of visitor, a Grand Demonstration in 5 acts, and jobs without end after it.

## Run it and test it

- Open `projects/game-16/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-16/test/check.mjs`. It also plays a short game in every room without a screen.
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.
- `pictures/staged-1` to `staged-8` were set up on purpose, not met in play: first moment, a launch, the bath, the upside-down room, building, act 5, the last scene, the yard on a laptop.

## Who has looked at it

- Only the builder and the builder's bots. No outside review has happened yet.
- A bot played the page itself through its touch handling and its buttons, on a sped-up clock, from a new save past the ending: twice at 390 x 844 (7 reloads in all) and once at 1280 x 800 (6 reloads). No page errors, nothing lost on reload. The bot does not see: it knows where things are.
- Bots on the rules alone, ten full games: average 34 to 44 minutes to the ending (four games), skilled 28 to 59 (three), careless 35 to 68 (three). All ten reached it. Longest wait between rewards: 1.8 minutes. Bots do not stop to read, so people will probably be slower.
- Also tried by script: 400 randomly damaged saves, blocked storage, reduced motion, pause and resume, the keys, a reload inside an act, and closing the page just before the last scene.
- The panels were looked at in pictures at 360 x 640 with pretend phone edges (50 above, 140 below), 390 x 844 and 1280 x 800.

Nobody has played it on a real phone or listened to its sound. Please do both before it goes live.

## What is still weak or broken

- No person has played it. Whether it is funny, and whether throwing feels right under a real thumb, is unproven.
- Drawing takes about 8 to 12 ms a frame on a busy computer without graphics help. Going into a room for the first time can stop the picture for up to about half a second there while its art is made.
- On a very small screen with large phone edges the room is small (about 190 points wide at 360 x 640), so dolls are hard to pick up exactly.
- Some orders are fiddly for the bots: several flips in a quiet room, and the loft orders. "Do this later" puts one aside.
- Buttons pile up near the end: 3,500 to 17,000 are left over, with only wall patterns to spend them on.
- Skilled players are not reliably faster than average ones.
- A doll can take up to about ten seconds to get up when it is wedged. "All up" helps.
- A reload drops the show in progress, a parcel not yet opened, a visitor, and the goes used in an act.

## What must not change

- The save key, `v: 1`, and the ids of rooms, inventions, orders, tricks, hats and volunteers: saves refer to them.
- `fin` is set only by winning act 5. `finSeen` is set when the last scene reaches its last card; until then the scene plays at the next opening.
- The numbers shown under Judges are read from the same tables the rules use. Keep it so. The same goes for the parcel odds and the guarantee.
- Nothing may push a doll faster than the machine itself moves (`push`), or bodies start to explode. Machines throw with `kick` and `fling` only.
- No blood, wounds, pain, weapons or begging. No real money, daily streaks, goals that count time, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

### Layout of the script, in order
1. **Rules**, from `/* SIM` to `/* END SIM */`: the bodies (`makeDoll`, `think`, `muscle`), `ITEMS`, `ROOMS`, `ORDERS`, `TRICKS`, `HATS`, `ACTS`, then `newWorld(meta, seed)`, `enter`, `arrive`, `step(s)` for 1/60 s. `s.m` is what is saved. `s.ev` is the list of events the page turns into effects, and it must be emptied.
2. **Drawing**: dolls, hats, inventions and rooms. Pictures are made once and kept in `SPR`.
3. **Sound**: `wake`, `snd`, `voice`, `music`.
4. **The page**: `mend` (repairs a loaded save), `save`, `size`, effects, `events`, pointer and keys.
5. **Panels**: rooms, orders, crew, building, walls, the last scene.
6. **The loop**: `draw`, `tick(dt)`, `frame(now)`, `pause`, `resume`.

### Saving
- `flop-works-save-1`, with `v: 1`. The sound choice (`mute`) is inside it. Saved every 5 s of play, after each show, on closing a panel, when hidden and on page close. Works with storage blocked.

### What must stop when the game is put away
- `pause()` saves, lets go of whatever is held, stops the frame loop and suspends the sound. `resume()` starts both again and may be called twice safely. Both run by themselves when the page is hidden or shown.
- Listeners on `window`: keydown, keyup, click, resize, blur, pagehide. On `document`: visibilitychange. On the reduced-motion query: change. The rest sit on the game's own elements.
- Short timers only take a notice or a colour away.

### Sound on and off in code
- `muted` is the one flag. `mute()` turns it over, updates the button and saves. For a temporary silence use `pause()`.

### Assumes the full window
- `size()` reads `innerWidth` and `innerHeight`, and the phone edges from the element `#probe`. Styles target `html, body` and plain ids (`c`, `ui`, `sheet`, `card`, `tray` and others).
- The room is always 400 x 480 units; 100 units are a metre.
