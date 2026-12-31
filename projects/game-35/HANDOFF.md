NOT READY

Where it stands on 31 December 2026: finished and played to its ending by bots. The outside reviews are still to come.

# One Claw on the Wheel (game-35)

## Run it and test it

- Open `projects/game-35/game/index.html`. Nothing to install.
- Quick check: `node projects/game-35/test/check.mjs` (also sails six trips with the rules alone, and tries damaged saves).
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle of a trip, the sound button.

## Who has looked at it

The builder, with bots and pictures. No person on a real phone yet, and nobody has heard the sound.

- Rules in Node, whole games from a new save to the ending, with 17 seconds counted between trips. Average, careless and skilled players: 45 to 47 minutes, no boat lost, 22 to 25, 17 to 20 and 23 to 27 of 32 dares. A player who only steers and never touches anything else: 97 to 125 minutes, 39 to 58 boats lost, and still gets there. The bots are never lost in a menu, so people will need longer.
- A browser bot played through the page's own pointer handlers (events made in the page, clock sped up), with reloads: at 390 x 844 and 360 x 640 with faked edges of 50 and 140 pixels, and at 1280 x 800. All three reached the ending and two trips after it. The run at 390 x 844 was made in two halves: a page error in a hint stopped the first at the ending; it was fixed and the second half went through.
- In a throwaway copy of the real feed (commit 6589769), its own tests for a game passed: phone, small, fold, life and two wanders. Real touches: a swipe up left at once at seven moments of the first trip, from the rest panel, the harbour, the desk, the stall, the trips, the log, the result cards, the result list and the ending. The trip stood where it was left. A hold that drifts slowly stays, and a quick stroke after a rest leaves.
- Damaged, old and blocked saves were tried, and reduced motion opened without errors.

## What is still weak

- Sound was written, never listened to. Smoothness on a real phone is unproven.
- Even a careless bot loses no boat if it pumps. Skill shows in marks, ribbons and dares, not in sinking.
- Bots find only 8 of the 24 odd uses. Nobody knows yet how many a person finds.
- A reload loses the trip in progress. The game says so by simply starting from the harbour.
- On a wide screen the wheelhouse sits in the middle, with plain wall at the sides.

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
