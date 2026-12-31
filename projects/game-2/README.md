# Duel for Rain

One-on-one duels of timing, to win back the weather.

**How it plays:** tap to strike, press as a ring closes to parry, swipe to dodge, then choose powers and flaws for the next duel.

**In it:** 6 areas, 30 rivals with 6 bosses, 21 powers, 14 flaws, 18 skills, 30 hats, an ending and an endless Long Storm.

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
