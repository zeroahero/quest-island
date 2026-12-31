READY

# Town of Many Hats (game-5)

Change your hat, change who you are, and see what the town does.

**How it plays:** use your hat on someone with a star, choose which hat handles the trouble that follows, and play a short activity; the result sets off the next problem.

**In it:** 10 hats with an activity each, 21 residents, 4 districts, 154 story moments, secrets, events, vehicles, a home and a parade.

## Run it and test it

- Open `projects/game-5/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-5/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, three rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 25 findings, all fixed. Rounds 2 and 3 brought none. Round 3 looked at this exact version.
- The builder's bot played it from a new save past the Grand Hat Parade on a phone and a laptop size, with 16 reloads each, and found nothing in the end. It sent page events, not real touches. Before that, one loss was found and fixed: closing the page during the parade skipped its ending.
- The final version also had a short hand-driven play on a phone size: a story begun, a reload, and the story offered again.
- The reviewers themselves did not get past town level 2. Two of the twelve marvel banners were seen, not all.
- Two tiny ideas from round 3 were left: after a reload during the parade the last card says +0 cheer and +0 buttons (they were already paid), and the last row of the wardrobe sits close to the edge on laptops.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never tried on a real phone or by ear. Phone smoothness is unproven.
- An activity under way restarts after a reload; the story keeps its place.
- At 360x640 the tallest cards leave only a small strip of town.
- Careless players reach the parade after about 90 minutes in simulation; average ones after about 50.
- A careful player sees few of the funny endings unless a wish asks for one.

## What must not change

- The save key, `v: 1`, and the ids of hats, residents, troubles, buildings, events, marvels, items and vehicles. The order of `TK` matters too: residents' earned names are stored by it.
- Every outcome line ends in `>trouble`, and each hat's entry has exactly five parts.
- `may(k)` stays the only gate, for buttons and keys alike. Closing a card must never show queued news by itself.
- Marvel odds shown are the real ones, with their guarantee. Change text and numbers together.
- No real money, daily streaks, goals that count time played, loss for staying away, or faked near misses. Residents never complain that the player was gone.
- Big effects stay for big successes, and every story keeps a clear end with a fine place to stop.

## Notes for moving it into the app

The app allows no frames, so where a note below suggests an iframe, keep the ids and styles inside the game's own element instead. The game does not have the `window.Game` interface of `games/README.md` yet.

One HTML file: styles, markup, then one script inside a single block (`{ ... }`), so its `const`, `let` and functions are not global. No libraries, images or network.

## Layout of the script, in order
1. **Rules and story text**, from `/* SIM` to `/* END SIM */`. No drawing or page access; runs alone in Node. `T` and the tables hold the tuning. `M` (trouble by hat), `OPEN`, `TWIST`, `EVENTS` and `SECRETS` hold the writing. `S0()` is a new save and `revive(raw)` repairs a loaded one. `resolve`, `finish`, `finishEvent` and `fillWishes` run stories and rewards. `stepTown` moves residents, weather and the clock. `G` holds the ten activities.
2. **Drawing kit** (`/* ---------- drawing kit`): people, hats, icons, buildings, furniture. `x` is the canvas being drawn on; `on(ctx, fn)` swaps it.
3. **Sound and the town view** (`/* ---------- sound`): `audio`, `tone`, `SFX`, `music`, then `sized`, cached ground, `drawTown`, `scene`.
4. **Pictures for the activities**: `GD`.
5. **The page**: saving, notices, `may`/`use` (the one rule for what may open), cards (`sheet`, `closeSheet`), stories, events, the parade, home, panels, input.
6. **The loop**: `update(dt)` and `frame(now)`, then the start-up lines, including `resume()`.

`S` is what is saved. `W` is the running town and is rebuilt on load. Level-ups and marvels wait in `queue`; only the loop or `news()` may show them.

## Saving (localStorage, always in try/catch)
- One key, `town-of-many-hats.save`, with `v: 1`. It includes the mute choice.
- Saved every 8 s, after each reward, on closing a card or panel, when hidden and on page close. The game also works with storage blocked.
- Stories and events under way are saved and offered again on opening. `dq` pays out a dash that was cut off, `lvS` replays level cards not yet seen, and `cred` replays the parade until its last card is closed.

## What must stop when the game is put away
There is no stop function yet; one has to be added. Call `rest()` (pauses a dash or an activity), then `save()`, then:
- `requestAnimationFrame(frame)`: re-asks for itself for ever. Keep its id and cancel it. It drives everything, including music.
- Short `setTimeout` calls (notices, confetti, counting numbers, a thrown bun landing, the sleep screen). All end within about 4 s, but some touch the page, so either let them finish or guard them.
- Listeners on `window`: keydown, keyup, blur, pagehide. On `document`: visibilitychange. All others sit on the game's own elements.
- The audio context `AC`: `AC.suspend()` to pause, `AC.close()` to end. If closed, set `AC` to null so `audio()` can make a new one.
- Arrow keys, WASD, space, E, H, R, B and M are captured for the whole window. Limit them to the game.

## Sound on and off in code
- `mute()` flips the player's own choice, updates the buttons and saves. For a temporary silence use `AC.suspend()` and `AC.resume()`.
- `audio()` creates the context on the first touch or key. `AC` is null until then. Coming back to a visible page resumes it.

## Assumes the full window
- `sized()` reads `innerWidth`/`innerHeight` every frame and sets the stage width, `VW` (town units across), `VH`, `WIDE` and the `--w` variable. Swap those two for the host element's size.
- The styles use `@media` on window shape and height, and `vh` for the picture strip. Change them to container queries.
- Styles target `html, body, button` and plain ids (`c`, `top`, `bar`, `sheet`, `panel`, `home`, `map` buttons and others), which may clash. `$` is `getElementById`. Prefix them or use a shadow root.
- Wide panels darken what is behind them with a very large shadow; the stage clips it.
- Safe-area insets are used at the top and bottom.
