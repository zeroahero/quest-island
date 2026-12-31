NOT READY

Where it stands on 31 December 2026: finished by its builder and tested past its ending. Left to do: an outside review, and the fixes from it.

# After You, Duck (game-27)

## Run it and test it

- Open `projects/game-27/game/index.html`. Nothing to install.
- Quick check: `node projects/game-27/test/check.mjs` (also flies fifteen races with the rules alone).
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle of a flight, the sound button.

## Who has looked at it

Only the builder, with bots and pictures. No reviewer, no person and no real phone yet, and nobody has heard the sound.

- Rules in Node, every third or fourth flight, three times each. In time for a dry place: never touching it 0 in 100, holding all the time about 10, careless about 17, average about 67, skilled about 90.
- A browser bot with real touches, its clock sped up, went from a new save through the ending (after about 45 minutes of play) and into the way home: 38 flights, 22 reloads in the middle of things, no page errors. It reacts in a quarter of a second and sees every soft place, and it came first almost every time. After that the later rivals were made smarter; against those it wins by a tenth of a second or loses.
- In a throwaway copy of the real feed, the feed's own tests for a game passed (phone, small, life, wander), and a swipe up left at once from play, a hold, every page and the ending.
- Damaged, old and blocked saves, a finger taken away, strokes up and down, edges of 50 and 140 pixels were tried.
- A picture takes about 1 ms to draw on a laptop. The first one of a flight takes 40 to 110 ms.

## What is still weak

- Sound was written, never listened to. Smoothness on a real phone is unproven.
- The bots know exactly where the soft air is. People will need longer, and may find the later lands hard. If so, lower `eng` and `pace` in `newFlight`.
- Ducks are not equal: Wendell and Colonel Mudge help most.
- Two thirds of the map is beside the route on a wide screen, and only scenery.

## What must not change

- The save key and `v: 1`; the ids of ducks, bag things and food; the order of `STAGES`, `DARES` and `CARDS`. Saves refer to them.
- `step()` moves every bird, yours too, by the same air and breath. No rival's `eng` may be above 1.
- The odds text on the Post page and `PODDS` are the same numbers.
- No up or down moves and no scrolling pages, or the feed can no longer be left from anywhere.
- No real money, streaks, timers, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, one script in one closed function. Nothing global.

**Script, in order:** rules (`course(n, home)` lays a flight, `newFlight`, `step(S, I)` at 1/60 s, `think` for the others; `S.ev` is the list of events the page empties) · drawing (`paint` bakes a piece of map a little at a time, `birdArt`, `sprites`) · sound (`SFX`, `music`) · the flight on the screen (`draw`, `hud`, `hint`) · saving (`mend`, `D`) · pages (`showResult`, `showNext`, `showFlock`, `showMap`, `showCards`) · `ending` · touch · the loop (`tick`, `frame`).

**For the feed:** `projects/game-27/feed/own.json` and `own.js` are ready and were tried. `save()`, `pause()`, `resume()`, `setMute(true or false)`, `told()` gives one line on how it is going. Muted is the flag `mute`. The sound button is `#snd`. Pages are in `#sheet` (shown with the class `on`), and `page` holds the name of the open one.

**Swipes:** `still:()=>true`: a flick up or down anywhere changes games at any moment. In the first 250 ms of a touch 8 px more up or down than sideways undoes it; after that only `pointercancel` does, and then the sky stands still (`frozen`) until the next touch.

**Saving:** `localStorage` key `after-you-duck-1`, one object with `v: 1`, sound choice included. Saved every 4 seconds in a flight, after every choice, when hidden and on page close. A flight goes on where it was.

**What must stop:** `pause()` saves, cancels the one `requestAnimationFrame` and suspends the audio context `AC`. One harmless `setTimeout` of 0.9 s lets somebody's aunt speak. Listeners on `window`: keydown, keyup, blur, pagehide, resize, pointermove, pointerup, pointercancel; on `document`: visibilitychange, which calls `pause()` and `resume()` itself.

**Assumes the window:** `size()` reads `innerWidth` and `innerHeight`, and the edges from `#probe`. Left and right arrows, A, D and space are taken while the game is in front.
