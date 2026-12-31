READY

Where it stands on 31 December 2026: finished, and played to its ending by bots. Gemini reviewed it once (one read the code, one looked at pictures and a recording) and had 21 findings: 12 real, 4 partly, 5 not faults. The real ones are fixed. The fixes were checked by the builder only: there was no second round, and no outside reviewer has played it.

# One Claw on the Wheel (game-35)

## Run it and test it

- Open `projects/game-35/game/index.html`. Nothing to install.
- Quick check: `node projects/game-35/test/check.mjs` (also sails seven trips with the rules alone, and tries 399 trips from the hat and damaged saves).
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle of a trip, the sound button.

## Who has looked at it

The builder, with bots and pictures, and two Gemini reviewers in one round. No person on a real phone yet, and nobody has heard the sound.

- From that round, fixed: the first trip could be sunk after all; steering keys stuck when let go during a rest; a touch the feed took back left the wheel, a lever or the jam lid changed; one trip gave no prize; the weather glass did not help at night; trips from the hat could bring salt spray and no wiper; one dare could not be done with an empty sill; the cat could not be petted while eating; an odd use found in a trip that was left was never paid; the photo did not stop a sting; Escape opened the rest panel while docking; clouds showed their circles; banners hid the passengers; two numbers lay on each other.
- Not changed, on purpose: a touch that goes 8 px up or down in its first quarter second lets go (that is the feed's rule); dark rocks at night need the lamp; the blue at the bottom of the cabin is the water that has come in.
- Rules in Node, whole games from a new save to the ending, with 17 seconds counted between trips. Average, careless and skilled players: 45 to 47 minutes, no boat lost, 22 to 25, 17 to 20 and 23 to 27 of 32 dares. A player who only steers and never touches anything else: 97 to 144 minutes, 39 to 70 boats lost, and still gets there. The bots are never lost in a menu, so people will need longer.
- Computer windows, after the picture was made to fill them: every screen looked at in pictures at 1280 x 800, 1366 x 768 and 1920 x 1080. Browser bots sailed 26 to 31 trips at each of those sizes from a new save, with reloads and no errors; the 1280 and 1366 ones got to the ending, the 1920 one ran out of time before it. A phone-size bot (390 x 844) reached the ending too, and phone pictures look as before. In a trial copy of the feed: its phone, small, fold, desk (four different click orders), life and wander tests, and leaving in the middle of play.
- A browser bot played through the page's own pointer handlers (events made in the page, clock sped up), with reloads: at 390 x 844 and 360 x 640 with faked edges of 50 and 140 pixels, and at 1280 x 800. All three reached the ending and two trips after it. After the review fixes, two of them (390 x 844 and 360 x 640) sailed all 32 trips again from a new save to the ending, with 10 reloads each. No page errors, nothing lost.
- In a throwaway copy of the real feed (commit 6589769), its own tests for a game passed: phone, small, fold, life and two wanders. Real touches: a swipe up left at once at seven moments of the first trip, from the rest panel, the harbour, the desk, the stall, the trips, the log, the result cards, the result list and the ending. The trip stood where it was left. A hold that drifts slowly stays, and a quick stroke after a rest leaves.
- Damaged, old and blocked saves were tried, and reduced motion opened without errors.

## What is still weak

- Sound was written, never listened to. Smoothness on a real phone is unproven.
- Even a careless bot loses no boat if it pumps. Skill shows in marks, ribbons and dares, not in sinking.
- Bots find only 8 of the 24 odd uses. Nobody knows yet how many a person finds.
- A reload loses the trip in progress. The game says so by simply starting from the harbour.
- On a computer the wheel and the instruments stay in the middle, within reach of each other; the sea, the window, the sill and the wall go on to both edges.

## What must not change

- The save key and `v: 1`; the ids in `THINGS`, `CAST`, `TRICKS`; the order of `TRIPS`. Saves refer to them.
- One claw: `S.held` is one thing or nothing.
- The odds text in the stall and the draw in `settle()` say the same: 40 in 100, and the third trip without one always brings one.
- No up or down moves and no scrolling lists, or the feed can no longer be left from anywhere.
- No real money, streaks, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, one script in one closed function. Nothing global.

**Script, in order:** rules (`THINGS`, `CAST`, `TRICKS`, `TRIPS`, `board`, `step(S)` at 1/60 s, `grab`, `move`, `drop`, `cancel`, `judge`) · progress (`fresh`, `mend`, `launch`, `settle`, `buy`, `drawn`) · clay drawing (`clay`) · pictures (`ART`) · sound (`SND`) · the view (`size`, `room`, `outside`) · screens, hints, input, results, harbour, panels, ending · the loop.

**For the feed:** `save()`, `pause()`, `resume()`, `back()`, `setMute(true or false)`; `told()` gives one line on how it is going. Muted is the flag `mute`. The sound button is `#snd`, the rest button `#quit`. `scr` is `trip`, `result`, `harbour` or `fin`; `panel` is set while a panel is open.

**Swipes:** use `still:()=>true` in `own.js`: a flick up or down anywhere then changes games at any moment. `taken()` undoes a touch the feed takes away (`pointercancel`); the trip then waits for the next touch. One limit, as in the other games: a finger already dragging sideways has to lift before it can swipe away. The `own.js` that was tried:

```js
Page.own({save,button:'#snd',muted:()=>mute,still:()=>true,back,rest:()=>panel?100:scr==='harbour'?32:0,tell:told});
```

with `"uses": ["save","mute","panel","told","scr","back"]`.

**Saving:** `localStorage` key `one-claw-1`, one object with `v: 1`, sound choice included. Saved after every trip, purchase and choice, when hidden and on page close.

**What must stop:** `pause()` saves, cancels the one `requestAnimationFrame`, silences the held sounds and suspends the audio context `AC`. The page calls `pause()` and `resume()` itself on `visibilitychange`.

**Assumes the window:** `size()` reads `innerWidth` and `innerHeight`, and the edges from a hidden probe. Left and right arrows, A, D, space, H, P and Escape are taken while the game is in front.
