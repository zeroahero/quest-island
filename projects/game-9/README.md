# Hollowlight Camp

Keep one fire alive through six nights in a dark wood.

**How it plays:** by day, chop wood, explore, rescue campers and build; by night, feed the fire and aim a lantern at what comes out of the dark. A trip is six nights, and it is saved at every dawn.

**In it:** 6 areas, 11 buildings, 10 friends, 6 roles, 18 dawn gifts, 24 keepsakes, 7 creatures, 3 bosses and the Hush, 5 trails, lasting upgrades, a true ending and an endless Long night.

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
