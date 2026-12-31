# Sleepwalk Hotel

Relight a sleeping hotel and wake nobody.

**How it plays:** tap where to go; tap a boiler, then tap again each time the needle is on gold. Keep out of the way of sleepwalking guests, and be back in the lift when the bell rings.

**In it:** 5 wings, 25 landings, 10 kinds of guest and 5 big ones with a rule each, 8 porters, 24 cards, a trolley of tools, 4 helpers, lost things to give back, an ending, and an endless lift after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse or the keyboard (arrows or WASD, Shift to run, Space to stoke).
- Only taps. Nothing scrolls, nothing is dragged or held, so a swipe up is always free for leaving the game.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The first tap plays, and the first success is easy. No instructions in the way.
- Being caught on the very first landing costs nothing.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, with a guarantee under every random find, and the real odds shown.
- There is always something in sight not reached yet.
- A run ends cleanly. The next one never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
