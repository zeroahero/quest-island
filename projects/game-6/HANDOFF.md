READY

# Wake the Quiet (game-6)

Wake seven silent islands with the music you carry.

**How it plays:** drag to move; your instrument plays by itself near stuffed creatures. Two skills and a dodge do the rest. Quests lead to a boss, then a tram to the next island.

**In it:** 7 islands, 7 bosses, 14 instruments, 5 stats with 15 perks, 21 creatures, 21 lost notes, an ending, encores and an endless stage.

## Run it and test it

- Open `projects/game-6/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-6/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, three rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 23 findings, all fixed. Round 2 brought two, both fixed. Round 3 brought one small one.
- That last one is fixed too, and Gemini has not seen the fix: losing an Encore boss fight wiped the count of a side quest on that island. It is one condition in `down()`, tested against the rules in the three cases that matter.
- The builder's bot finished three whole games through the real buttons, plus the encore, the endless stage and a reset, with seven awkward reloads or exits each, and found nothing at the end. That was before the one-line fix.
- The final layout also had a short hand-driven play on a laptop size, with a reload.
- The reviewers themselves did not get past the second island.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never played on a real phone, by a person or by ear. Drawing took about 3 ms a frame on a desktop computer; phone smoothness is unproven.
- A reload during a boss fight starts that fight again from camp, and drops the current streak.
- Skilled players rarely lose before the fifth boss.
- After a lost boss, a short optional rehearsal keeps goals close together. In the last eight simulated games the longest wait was under five minutes; an unlucky player could wait longer.
- With many creatures at once, warning shapes can overlap; the red stays readable but busy.

## What must not change

- The save key, `v: 1`, the ids of instruments, creatures, stats and goals, and the order of islands and quests: saves refer to them.
- `end` is set only by a first win over the last boss. Older finished saves do not have it and must not be given it.
- `rest` (nothing fights until the first move, or after ten untouched seconds) and the calm camp.
- Buskers do at most a quarter of a creature's health and never the last hit.
- Odds shown are the real ones, with their guarantees. Change text and numbers together.
- No real money, daily streaks, goals that count time played, loss for staying away, or faked near misses.
- Red means danger and nothing else on the ground. Ordinary hits stay small; big effects are for bosses and last-instant dodges.

## Notes for moving it into the app

The app allows no frames, so where a note below suggests an iframe, keep the ids and styles inside the game's own element instead. The game does not have the `window.Game` interface of `games/README.md` yet.

One HTML file: styles, markup, then one script inside a single block, so its names stay out of the page. No libraries, images or network.

## Layout of the script, in order
1. **Rules**, from `/* SIM` to `/* END SIM */`. No drawing or page access; runs alone in Node. `T` and the tables (`AREAS`, `MOBS`, `BOSS`, `INST`, `STATS`, `GOALS`) hold the tuning. `fresh(save)` starts, `step(s, input, dt)` advances by 1/60 s, `enter(s, island)` changes island, `mend` repairs a loaded save. `s.G` is what is saved; the rest of `s` is the current scene; `s.ev` is the list of events the page turns into effects, and it must be emptied.
2. **Drawing helpers and art**: instruments, creatures, bosses, hero, people, scenery. `x` is the canvas being drawn on.
3. **Sound**: `AU` (effects), `VOX` (one voice per instrument), `MU` (music, one more layer per quest).
4. **Saving and view state**: `load`, `save`, `size`, ground tiles, notices, `events()` (one branch per event).
5. **The picture**: `draw()`, `drawTele` (warning shapes), `pointers`.
6. **Words and panels**: `hud`, `hints`, reveal cards, menu (`render`, `act`).
7. **Tram ride and finale**: `ride`, `land`, `owed`, `startEnd`, `endEnd`, `drawScene`.
8. **Input**, then **the loop**: `tick(now)`.

## Saving (localStorage, always in try/catch)
- One key, `wake-the-quiet-save-v1`, with `v: 1`. It holds progress and settings (mute, button side).
- Saved about every 6 s of play, after quests, bosses, cards and menus, when hidden and on page close. The game also works with storage blocked.
- `offer` (a boss gift not yet chosen) and `end` (the ending not yet finished) stay in the save until given. `owed()` shows them again.

## What must stop when the game is put away
There is no stop function yet; one has to be added. Call `save()` first, then:
- `requestAnimationFrame(tick)`: re-asks for itself for ever. Keep its id and cancel it. It drives everything, including music.
- Short `setTimeout` calls (under 0.2 s) for a pressed button, a scroll and one title. They are harmless, but should find their elements still there.
- Listeners on `window`: keydown, keyup, blur, pagehide. On `document`: visibilitychange. On the reduced-motion media query: change. All others sit on the game's own elements and go with them.
- There are no intervals, observers or workers.
- The audio context `AU.c`: `suspend()` to pause, `close()` to end. After closing, set `AU.c` to null.
- Arrow keys, WASD and space are captured while playing. Limit them to when the game is open.
- When bringing it back without a reload, set `last = 0` before asking for the next frame, so no time jump is counted.

## Sound on and off in code
- `act('mute')` switches it, updates the button and saves the player's choice. `s.G.set.mute` is the current value.
- For a temporary silence use `AU.c.suspend()` and `AU.c.resume()`, which leave the choice alone.
- `AU.on()` creates the context on the first touch or key. `AU.c` is null until then. Coming back to a visible page resumes it.

## Assumes the full window
- `size()` reads `innerWidth` and `innerHeight` every frame. Swap them for the host element's size. It puts `wide` on `#stage` for anything wider than 0.62 of its height.
- Styles target `html, body`, bare `button`, `canvas` and `kbd`, and plain element ids (`c`, `top`, `menu`, `card`, `panel`, `body`, `close` and others), which may clash with the app. `$` is `getElementById`. Prefix the ids and limit the styles to the game's own container.
- The dimmed area behind the wide menu is a very large shadow, clipped by `#stage`.
- Phones see 420 units across; wide windows see 640 units of height. Safe-area insets are used at the top and bottom.
