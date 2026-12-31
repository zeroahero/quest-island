# Mind the Spoon

A giant's spoon, through very small villages.

**How it plays:** the cart goes by itself. Slide sideways to steer, hold to slow down. The load is as long as a street: the front goes round the corner, and the far end sweeps across the square. A pale trace shows where the end will go. Sweep up the gold, miss the villagers, or take them along.

**In it:** 7 lands, 35 deliveries, 16 loads that each behave their own way, 7 pullers, 6 helpers, 35 letters from giants, 20 drawings for the margin, 16 dares, side roads, an ending, and then the washing-up.

- The whole game is `game/index.html`: one file, no pictures, nothing to install, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop. Keys: left and right arrows (or A and D) to steer, down arrow, S or space to slow down.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens on the game. A drawn hand shows each move once, without words.
- Nothing uses up or down. A swipe up or down leaves at once, whatever is happening, and the cart then stands still until the next touch.
- A delivery always arrives. Touching nothing and taking everybody along are both ways to win.
- Every road is driven by the computer first, and the gold lies where a good line passes, so there is always a way through.
- The odds shown are the real ones. No real money, streaks, or loss for staying away.
