READY

# Sorry About the Town (game-25)

A small beast, a cardboard village, no brakes.

**How it plays:** tap a house and the beast runs into it. Slide sideways to walk, hold and let go for a big one. Whatever falls knocks over what stands beside it. In the evening everybody glues it back together.

**In it:** 7 places, 24 parts with 12 secret pairs, 3 kinds of defence, 3 visitors from the garden, 9 buildings to help with, 40 dares, 6 gifts, a photo album, an ending and another egg.

## Run it and test it

- Open `projects/game-25/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-25/test/check.mjs`. It also plays 14 days with the rules alone.
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle of a day, and the sound button.

## Who has looked at it

- The builder's bots only, so far. One plays the real page with real touches, reloads and swipes; it reached the ending on 390 x 844, 360 x 640 and 1280 x 800, and went on from a new egg. Simulated players (careless, average, skilled) reached the ending in 11 to 28 days, about 27 to 54 minutes.
- 416 broken saves, blocked storage and five window sizes were tried: no errors.
- Gemini, two rounds with three reviewers: one read the code, one played, one judged how it looks. The first found 24 things. The second found those put right and five smaller ones, which are fixed too: the first tap on the moon was lost on a slow phone, parts changed before the first move were not worn, a drag on a button could press it, and the small pictures of the parts and the size on the tape were hard to read. Those last five fixes were tested by the builder, not seen by Gemini. The reviewers did not play every place.

Nobody has played it on a real phone or listened to its sound. Please do both before it goes live.

## Swiping away

It is safe with `still: () => true`. Real upward touches were tried in a copy of the feed: in the street, on a house, while winding up, while running, on every card, on the map, in the helping game, in the ending and at the egg. All left at once. The one exception is a finger that is already sliding sideways: the feed treats that stroke as the game's, and the next stroke leaves.

- A stroke of 8 px or more up or down in the first quarter of a second is let go by the game itself. Later it relies on `pointercancel`.
- A finger that is taken away costs nothing: a big one being wound up is let down, and no daylight is spent.

## What is still weak

- Never tried on a real phone or by ear. Drawing took 6 ms a frame on average on a phone size and 14 ms on a laptop size, without graphics acceleration on a busy computer, with single frames far above that.
- From the middle of the game on, almost everything falls every day, so skill shows mostly in how few moves it takes.
- A reload in the middle of a day puts loose pieces away; what had fallen, the daylight and the visitor's patience stay.

## What must not change

- The save key, `v: 1`, and the ids of places, parts, dares, helps and gifts: saves refer to them.
- The sun moves only when the beast acts. No clocks, streaks, goals that count time, loss for staying away, or faked near misses.
- Nobody is hurt. Villagers always come down under umbrellas.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single closed function. No libraries, images or network.

Layout of the script, in order: pieces and how they push each other; the buildings (`T`) and `PLACES`; the rules (up to `/* END SIM */`); drawing; the beast; sound; state, camera and effects; cards; the ending; touch and the loop.

- **Save** (localStorage, always in try/catch): `sorry-about-the-town-1`. `save()` writes it, also when the page is hidden or closed.
- **Pause:** `pause()` saves, stops the frame loop and quiets the sound; `resume()` goes on.
- **Sound:** the button is `#snd`, `muted` says whether it is off.
- **own.js** that worked in the copy of the feed: `save`, `button: '#snd'`, `muted: () => muted`, `still: () => true`, and a `tell` made from `M.day`, `s.P.name` and `M.g`.
- Safe areas at the top and bottom are measured from `#probe` at every change of size.
