# Sorry About the Town

A small beast, a cardboard village, no brakes.

**How it plays:** tap a house and the beast runs into it. Slide sideways to walk, hold and let go for a big one. Whatever falls knocks over what stands beside it. In the evening everybody glues it back together.

**In it:** 7 places, 24 parts for the beast with 12 secret pairs, 3 kinds of defence, 3 visitors from the garden, 9 buildings to help with, 40 dares, 6 gifts, a photo album, an ending that depends on how you treat the houses, and another egg.

- The whole game is `game/index.html`: one file, drawn and sounded by code, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the script between `/* SIM` and `/* END SIM */` and never touch the page, so they run in Node.
- Made for a phone held upright. It also works on a laptop with a mouse, or with the arrow keys and space.
- Progress is saved in `localStorage`, in the middle of a day too.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- No words at the start: the street is there, and a drawn hand shows a tap, once.
- The sun moves only when the beast does something. Looking around, walking and thinking cost nothing.
- The village answers what you do and never a clock, so nothing is lost by putting the phone down.
- Everything breaks along its glue lines. Nobody is hurt: the villagers float down under umbrellas and complain politely.
- Effects are sized to what happened: a lamp post is small, a chain of ten is not.
- A swipe up or down is never the game's. A finger taken away in the middle of anything costs nothing.
- No real money, no streaks, no waiting, no loss for staying away, no faked near misses.
