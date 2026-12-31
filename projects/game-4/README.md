# Shoal keeper

Lead a shoal of glowing fish and relight nine waters.

**How it plays:** drag a diver; fish follow and skim the blooms. Cross your own bubble trail to scoop up what is inside, then bank it at the bell and go deeper.

**In it:** 9 waters, 28 fish, 5 bosses, 41 requests, 9 charms, 18 keepsakes, an ending and a new tide.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse or the keyboard.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The first tap plays and the first success is easy.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, with a guarantee under every random find, and the real odds shown.
- There is always something in sight not reached yet.
- A run ends cleanly. The next one never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
