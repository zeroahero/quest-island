READY

Where it stands on 31 December 2026: finished, reviewed twice from outside, and the fixes checked.

# One Ball of Wool (game-29)

## Run it and test it

- Open `projects/game-29/game/index.html`. Nothing to install.
- Quick check: `node projects/game-29/test/check.mjs` (also plays nine nights of each of the four patterns with the rules alone).
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle of a night, the sound button.

## Who has looked at it

An outside review in two rounds (it played, looked and read the code): 23 findings, nearly all real, fixed. The second round found all it had looked at and read gone, and three small things more, fixed too. No person and no real phone yet, and nobody has heard the sound.

- At 1920 x 1000 and 1366 x 620 the picture fills the window and every button is inside it: start, day, night, bag and ending.

- Rules in Node, for four ways of building. Average player: the ending after about 45 minutes and 28 nights. Skilled: 42. Careless: 60 to 65, with about ten visits that had to be tried again. These bots see everything that is on the screen, so people will need longer.
- A small tight world really is safer and poorer than a big one: about a fifth fewer loops. A long thin one loses the most.
- A browser bot with real touches, clock sped up, played from a new save to the ending at 390 x 844 (7 reloads, all in the middle of a night) and at 360 x 640, where it went on for nine nights of the next square. At 1280 x 800 with the mouse too, in several stretches. No page errors.
- In a throwaway copy of the real feed: its own tests for a game passed (phone, small, fold, life, one wander), and a swipe up left at once from eight moments: fresh, patch in hand, night, holding, visitor, bag, ending, small phone. The save was the same after. All of this was run again after the review's fixes.
- Damaged, old and blocked saves, reduced motion, keys, strokes that begin as taps, touches that are taken away.

## What is still weak

- Sound was written, never listened to. Smoothness on a real phone is unproven (a full world at double sharpness ran at 60 frames a second on a laptop without its graphics chip).
- An average bot loses very few patches, about one in ten nights. If people find the nights too easy, raise `1.35` in `plan()`.
- On a 360 x 640 phone in the feed a full world has places about 30 pixels wide. The nearest place takes the tap, it lights up under the finger, and sliding sideways moves to the next.

## What must not change

- The save key and `v: 1`; the ids of patches, made patches, creatures, tools and visitors; `GW` and `GH`. Saves refer to them.
- `worth()` must stay the only thing that says what a place pays: the numbers on the picture come from it.
- The odds page reads `odds()`, from the same `pool()` that `draw()` takes from.
- No up or down moves and no scrolling panels, or the feed can no longer be left from anywhere.
- The evening shows what is in `S.plan`, and the night plays exactly that.
- No real money, streaks, timers by day, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, one script in one closed function. Nothing global.

**Script, in order:** rules (`newWorld`, `pull`, `place`, `dusk`, `step(S)` at 1/60 s; `S.ev` is the list of events the page empties) · drawing (`TOP` for what stands on patches, `CREA`, `FOE`) · sound (`SFX`, `music`) · saving · window and camera (`size`, `look`) · events · the world (`paint`) · fingers and keys · the bag · the ending · the loop (`frame`, `tick`).

**For the feed:** `save()`, `pause()`, `resume()`, `setMute(true or false)`, `told()` gives one line on how it is going. Muted is the flag `mute`. The sound button is `#snd`. Panels are in `#sheet`, the playfield is `#field`. The two files for the feed that were tried are in `feed/`.

**Swipes:** `still:()=>true`: a flick up or down anywhere then changes games at any moment. `undo()` takes back a touch that turns out to be a stroke in its first quarter of a second, or that the feed takes away (`pointercancel`).

**Saving:** `localStorage` key `one-ball-of-wool-1`, one object with `v: 1`, sound choice included. Saved after every pull and patch, every five seconds of a night, when hidden and on page close.

**What must stop:** `pause()` saves, cancels the one `requestAnimationFrame` and suspends the audio context `AC`. There are no timers. Listeners on `window`: keydown, blur, pagehide, pageshow, resize, pointermove, pointerup, pointercancel; on `document`: visibilitychange, which calls `pause()` and `resume()` itself.
