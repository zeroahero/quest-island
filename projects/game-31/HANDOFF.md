READY

# Looking for Winter (game-31)

A hot road, a cold van, and winter is missing.

**How it plays:** the van drives by itself and the sun eats the cold. Hold the freezer to crank, the engine to cool it, the hatch to sell. Tap somebody and then a place, or slide them sideways, to send them there. At a fork, slide or tap to pick a road. Stops cost cold or coins and give people, parts, flavors and stories. When the cold is gone, a tow truck takes the van back a little; nothing found is lost.

**In it:** 6 stretches of country, 47 stops, 9 people with a talent and a bad habit each, 18 parts that show on the van, 14 flavors, 5 big ones and a last hill, 18 dares, 7 paints, an ending with a choice, and the way home with the rules turned round (now it is cold outside).

## Run it and test it

- Open `projects/game-31/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-31/test/check.mjs`. It also drives to Winter and home again with the rules alone.
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload at a stop and in a big one, and the sound button.

## Who has looked at it

- The builder's bots only, so far. Simulated players reached the ending in about 45 minutes (careless, 39 to 53), 34 (average) and 33 (skilled), and were home 10 to 11 minutes later. Careless ones were towed 2 to 3 times, the others not at all.
- A bot with real touches played the real page from a fresh start through the ending and home again, at 390 x 844 (18 reloads) and at 360 x 640 (20 reloads), after the review fixes, about 33 minutes of driving each; parts were also played at 1280 x 800. No page errors in the last runs.
- 6000 broken saves were tried: no errors.
- On computer screens every screen was looked at in pictures at 1280 x 800, 1366 x 768 and 1920 x 1080, and a bot with a mouse played there, at 1920 x 1080 up to the very end. Above 1280 x 800 everything is drawn bigger (`Z` in `size()`); on phones nothing changed.
- Gemini read the code and looked at pictures and a recording, on 31 December: 15 findings, 12 real and 3 partly right. All that was real is fixed. It did not play the game itself, and it has not seen the fixed version.

Nobody has played it on a real phone or listened to its sound. Please do both before it goes live.

## Swiping away

It is safe with `still: () => true`. Real upward touches were tried in a copy of the feed at 29 moments: driving, on a person, while holding the freezer, the wheel or the last hill, at forks, stops, every big one, on cards, in the ending. All left at once and nothing changed in the game.

- A stroke of 8 px or more up or down in the first quarter of a second is let go by the game itself. Later it relies on `pointercancel`.
- After the page has been away, nothing moves until it is touched, so coming back never costs any cold.

## What is still weak

- Never tried on a real phone or by ear.
- Average and skilled players are never towed, so the sun is more of a mood than a danger for them.
- A reload in a big one starts that big one again; a reload at a stop that offers things to search ends the search there.

## What must not change

- The save key `looking-for-winter-1`, `v: 1`, the ids of stops, parts and flavors, and the numbers of people and dares: saves refer to them.
- No clocks, streaks, loss for staying away, or faked near misses. Every fifth parcel is a big one at the latest.
- Nobody is hurt. Winter is not a villain.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single closed function. No libraries, images or network.

Layout of the script, in order: people, parts, flavors, stops (`STOPS`), dares; the rules (up to `/* END SIM */`); drawing people and parts; landscapes and the van; stop scenery; sound; state, effects and the header; panels and cards; the ending; touch, the drawn hand and the loop.

- **Save** (localStorage, always in try/catch): `save()` writes it, also when the page is hidden or closed. `mend()` repairs whatever is read.
- **Pause:** `pause()` saves, lets go, stops the frame loop and quiets the sound; `resume()` goes on.
- **Sound:** the button is `#snd`, `muted` says whether it is off.
- **own.js** that worked in the copy of the feed: `save`, `button: '#snd'`, `muted: () => muted`, `still: () => true`, `rest: () => card ? 100 : 0`, and a `tell` made from `LAND[M.l].n`, `M.home`, `s.cold` and `M.coins`.
- Safe areas are measured from the probe element at every change of size.
