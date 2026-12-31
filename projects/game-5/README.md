# Town of Many Hats

Change your hat, change who you are, and see what the town does.

**How it plays:** use your hat on someone with a star, choose which hat handles the trouble that follows, and play a short activity; the result sets off the next problem.

**In it:** 10 hats with an activity each, 21 residents, 4 districts, 154 story moments, secrets, events, vehicles, a home and a parade.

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
