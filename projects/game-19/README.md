# Bury a Teaspoon

Bury odd things and pick what comes up.

**How it plays:** tap bare earth to bury what is in your hand. Hold the shoot to water it, and let go when the water reaches the sleeping thing below. Tap the grown plant to pick it. Two plants side by side can cross into something new.

**In it:** 24 things to bury, 41 crosses to find, 5 stretches of flower bed, 5 neighbours with odd requests, 4 visitors, 6 kinds of weather, 8 tools, a locked box, an ending, and a second bed after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse or the keyboard.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens straight into the bed, with no instructions. A drawn hand shows the next touch if nothing happens for a moment.
- Nothing uses up or down, so a swipe can always leave.
- Nothing dies and nothing is lost by staying away. Plants stand still until somebody comes back.
- Pieces, prices and orders are what they say. No real money, no streaks, no faked near misses.
