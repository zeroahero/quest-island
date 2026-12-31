# Bellfolk and the Hush

Four living bells fight for you, and you choose when each one rings.

**How it plays:** the team fights by itself; tap a bell when it glows to ring its big move. Ring at the gold moment to stop a foe's wind-up, and ring two elements together to make a chord. Between fights, level up, find heroes and arrange the rows.

**In it:** 6 areas, 60 stages, 6 captains, 6 bosses, 31 heroes, 10 chords, talents, 40 goals, an ending and an endless stair.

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
