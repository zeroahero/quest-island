READY

# Wickling Hollow (game-3)

Hatch creatures, play with them and light a great tree.

**How it plays:** rub an egg until it hatches, choose one of three quick touch games to grow your creatures, and combine three grown ones of a kind into a glowing form.

**In it:** 36 kinds and one more, 10 quick games with 3 variations each, 7 places, 5 path keepers, visitors, fairs, a burrow to furnish and an ending.

## Run it and test it

- Open `projects/game-3/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-3/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, two rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 22 findings, all fixed. Round 2 brought none.
- The builder's bot then played the whole game. It found and fixed five faults that both rounds had missed: an ending, a reveal or a keeper's win lost on a reload, a script error with a visitor, and a reward lost when going back as a game ended. After that, three full runs from a new save past the ending, at three sizes with about 30 reloads each, found nothing.
- Gemini has not seen those fixes. A fresh Claude reviewer read them and found three small faults (the fair's prize when going back, a wrong New tag after a reload, unchecked values in damaged saves). They are fixed, and one more full run passed.
- The welcome-back present shows only after a few minutes away, so the bot never met it.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never tried on a real phone or by ear. Glowing creatures and light rays are the heaviest things to draw; phone smoothness is unproven.
- A reload drops the mini-game in progress. Finished fair rounds (`S.fp`) and the three cards stay.
- In simulation, average and skilled players finish at nearly the same time, and careless players can wait over ten minutes for a lantern, though other rewards continue.

## What must not change

- The save key, `v: 1`, and the order of kinds, places, eggs, personalities, furniture, rooms, visitors and goals: saves refer to them by number. Add only at the end.
- `NAMES` index 36 is Everglow, outside the 36 kinds in eggs.
- Odds shown are the real ones, with their guarantees. Change text and numbers together.
- Finished saves from before `S.end` existed are marked as having seen the ending in `load()`. Keep that, or old players get it again.
- Each lead keeps its three cards until a game is played, and triple pay is decided once a round. Rolling again on a switch lets players farm it.
- An untouched game gives no star and uses nothing up. Any real try gives at least one star.
- Creatures are never sad, ill or worse off because the player was away.
- No real money, daily streaks, goals that count time played, teasing at hatching, or faked near misses.
- Ordinary play stays quiet; the big show is for new kinds, glowing forms, new places and gold ribbons.

## Notes for moving it into the app

The app allows no frames, so where a note below suggests an iframe, keep the ids and styles inside the game's own element instead. The game does not have the `window.Game` interface of `games/README.md` yet.

One HTML file: styles, markup, then one script inside a single block, so nothing is global. No libraries, images or network.

## Layout of the script, in order
1. **Rules**, from `/* SIM` to `/* END SIM */`. No drawing or page access; runs alone in Node. Tables hold the tuning (`PLACES`, `EGGS`, `UPS`, `DECOR`, `GOALS`). `RULES` has the ten mini-games and the path keepers. `setUp` makes a game, `stepGame(g, dt, i)` advances it by 1/60 s, and `g.ev` lists events for the page, which must be emptied. `fresh()` starts a save, `load(text)` checks and mends one, `care()` pays out a finished game.
2. **Drawing helpers and characters** (`/* ---------- drawing helpers`): creatures (`drawC`), eggs, food, visitors, keepers.
3. **Places, furniture and icons**: `SC`, `scene()` (each place drawn once and kept), `FURN`, `ICON`.
4. **How each mini-game looks**: `GD`, one function per game, in a 400 x 560 field.
5. **Shell**: state, `store`, `restore`, `sides`, `fit`; then sound (`wake`, `tone`, `sfx`, `music`), particles, input.
6. **Page pieces**: bars, goals, life at home, map, sheets (`PANEL`, `open`, `closeSheet`).
7. **Playing**: `startGame`, `playStep`, `endGame`, results, hatching, combining.
8. **The loop**: `frame(now)`, then the start-up lines.

`S` is what is saved. `view` is the current screen: home, map, game, result, hatch or combine.

## Saving (localStorage, always in try/catch)
- One key, `wickling-hollow-save`, with `v: 1`. It also holds mute and calmer pictures.
- Saved after each game, purchase, hatch and swap, on going home, when hidden and on page close. The game also works with storage blocked.
- Big moments survive a reload. `S.show` is the id of a new creature whose card has not been seen yet; `S.fin` with no Everglow reopens the finale hatching; `S.fin` with `S.end` 0 reopens the ending until it is closed. The start-up lines at the end of the script pick these up. A win over a keeper is saved the moment it happens.
- `S.seen` is the time of the last save. At start-up `away()` turns the gap into a small present, capped at 4 hours.

## What must stop when the game is put away
There is no stop function yet; one has to be added. Call `store()` first, then:
- `requestAnimationFrame(frame)`: re-asks for itself for ever. Keep its id and cancel it. It drives everything, including music, messages and `later()`.
- `setTimeout` is used once, 60 ms, to fill the bars on a result card. Harmless if left.
- Listeners on `window`: pointerdown, blur, pagehide, keydown, keyup. On `document`: visibilitychange. All others sit on the game's own elements and go with them.
- The audio context `AC`: `AC.suspend()` to pause, `AC.close()` to end.
- Arrow keys, WASD, Space and Escape are handled for the whole window. Limit them to the game.
- On return without a reload, call `letGo()` to clear held input, then start one loop only. Time steps are capped, so a long gap is safe.

## Sound on and off in code
- Set `S.mute` to 1 or 0, set `out.gain.value` to 0 or .5 if `out` exists, then call `store()` and `hud()` to save and update the button.
- That writes the player's own choice. For a temporary silence use `AC.suspend()` and `AC.resume()`.
- `wake()` creates the context on the first touch or key. `AC` is null until then. Coming back to a visible page resumes it.

## Assumes the full window

- **31 Dec 2026: on a computer the game fills the whole window.** The old strip in the middle with scenery beside it is gone (any line below that still says so is out of date). When the window is wider than a phone, the picture is as wide as the window, play stays centred with its places carried on to both sides, and panels keep a comfortable width. Phones are unchanged.
- `fit()` reads `innerWidth` and `innerHeight` every frame and passes them to `sides()`. Swap them for the host element's size.
- `#side`, the drawn wood beside the play column, is `position: fixed`.
- Styles target `html, body`, `button`, `canvas` and plain ids (`c`, `hud`, `goal`, `nav`, `sheet`, `body`, `res` and others), and set variables on `:root`. Prefix them all, and the lookups through `$`, which is `getElementById`.
- The playfield is always 400 units wide; height follows the shape. Safe-area insets are used at the top and bottom.
