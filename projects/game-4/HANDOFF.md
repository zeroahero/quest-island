READY

# Shoal keeper (game-4)

Lead a shoal of glowing fish and relight nine waters.

**How it plays:** drag a diver; fish follow and skim the blooms. Cross your own bubble trail to scoop up what is inside, then bank it at the bell and go deeper.

**In it:** 9 waters, 28 fish, 5 bosses, 41 requests, 9 charms, 18 keepsakes, an ending and a new tide.

## Run it and test it

- Open `projects/game-4/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-4/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, two rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 20 findings, all real and all fixed. Round 2 brought none.
- After round 2 came a last polish that Gemini has not seen: the diver stays visible at the bell, boulders are slid round, a weak bubble no longer shortens a strong one, tall panels fade, and the ending can no longer be missed by closing the page. It passed the builder's tests and a short hand-driven play on a phone size, with a reload.
- The builder's bot then played the final version twice from a new save, past the ending and into the second tide, on phone sizes, with 36 reloads at awkward moments. It found nothing. The laptop size was not played through.
- The reviewers themselves did not reach the later waters, bosses or the ending.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never tried on a real phone or by ear. Drawing took 21 to 24 ms a frame without graphics acceleration on a busy computer; phone smoothness is unproven.
- A reload drops the combo, spilled glow and a boss fight in progress.
- Careless players can wait about 7 minutes between purchases, though other rewards continue.
- In simulation, average and skilled players earn nearly the same in waters 5 to 7.
- Resting fish can cover the diver's face for a moment.

## What must not change

- The save keys, `v: 1`, the ids of fish, charms and characters, and the order of waters, keepsakes and requests: saves refer to them.
- `fin` is set only by a first win of the last boss. Older won saves do not have it and must not be given it.
- `beat` (gates this tide) and `calm` (lasting record) stay separate.
- Odds shown are the real ones, with their guarantees. Change text and numbers together.
- No real money, daily streaks, goals that count time played, loss for staying away, or faked near misses.
- Ordinary gathering stays quiet, big effects stay for big successes, and the shoal rests until the player moves.
- Boulders need a gap between them of more than 20 units, or the diver can catch in the notch.

## Notes for moving it into the app

The app allows no frames, so where a note below suggests an iframe, keep the ids and styles inside the game's own element instead. The game does not have the `window.Game` interface of `games/README.md` yet.

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

## Layout of the script, in order
1. **Rules**, from `/* SIM` to `/* END SIM */`. No drawing or page access; runs alone in Node. `T` and the tables hold the tuning. `fresh(meta)` starts, `step(s, x, y, dt)` advances by 1/60 s, `enter` changes water, `mend` repairs a loaded save, `stow`/`unstow` keep the bag, place and gift. `s.m` is what is saved; `s.w` is the current water; `s.ev` is the list of events the page turns into effects, and it must be emptied.
2. **Drawing** (`/* ---------- drawing`): art functions and pictures baked once. `g2` is the canvas being drawn on.
3. **Sound** (`/* ---------- sound`): `wake`, `tone`, `noise`, `SND`, `music`.
4. **State and effects**: load, `save`, `events()` (one branch per event).
5. **Size and input**: `size`, `fit`, pointer, tap-to-swim (`tapAt`, `goal`), keys.
6. **The picture**: `draw()`.
7. **Panels and words**: `VIEW`, `card`/`uncard`, tutorial (`tut`), hatching, finale.
8. **The loop**: `tick(dt)` and `frame(now)`.

## Saving (localStorage, always in try/catch)
- `shoal-keeper-save-1`: progress, with `v: 1`. `shoal-keeper-options`: mute and music.
- Saved every 5 s of play, on banking, on closing a panel, when hidden and on page close. The game also works with storage blocked.

## What must stop when the game is put away
There is no stop function yet; one has to be added. Call `save()` first, then:
- `requestAnimationFrame(frame)`: re-asks for itself for ever. Keep its id and cancel it. It drives everything, including music.
- The `setTimeout` that starts the finale 2.3 s after the last boss. It is safe to cancel: `s.m.fin` stays in the save until the ending has reached its last card, and `resume()` plays it at the next opening. If the game is put away and brought back without a reload, call `resume()` then.
- Listeners on `window`: pointerdown, pointermove, pointerup, pointercancel, lostpointercapture, keydown, keyup, blur, pagehide, contextmenu. On `document`: visibilitychange. On the reduced-motion media query: change. All others sit on the game's own elements and go with them.
- The audio context `AC`: `AC.suspend()` to pause, `AC.close()` to end.
- `contextmenu` is blocked for the whole window, and arrow keys and WASD are captured. Limit both to the game.

## Sound on and off in code
- Set `opt.mute` or `opt.music`, then call `saveOpt()`; call `drawMute()` to update the button. `saveOpt()` also writes the player's own choice, so for a temporary silence use `AC.suspend()` and `AC.resume()`.
- `wake()` creates the context on the first touch or key. `AC` is null until then. Coming back to a visible page resumes it.

## Assumes the full window

- **31 Dec 2026: on a computer the game fills the whole window.** The old strip in the middle with scenery beside it is gone (any line below that still says so is out of date). When the window is wider than a phone, the picture is as wide as the window, play stays centred with its places carried on to both sides, and panels keep a comfortable width. Phones are unchanged.
- `size()`, `fit()` and `backdrop()` read `innerWidth`/`innerHeight`. Swap them for the host element's size.
- `size()` puts the class `framed` on `body` for wide windows. `#back` is `position: fixed`.
- `water(e)` accepts drags that start on `body` or `html`, so the side margins steer.
- Styles target `html, body` and plain element ids (`c`, `hud`, `nav`, `sheet`, `over`, `body` and others), which may clash. `$` is `getElementById`. An iframe avoids all of this.
- The playfield is always 400 units wide (`vw`); height follows the shape.
- Safe-area insets are used at the top and bottom.
