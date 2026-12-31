# Wickling Hollow

Hatch creatures, play with them and light a great tree.

**How it plays:** rub an egg until it hatches, choose one of three quick touch games to grow your creatures, and combine three grown ones of a kind into a glowing form.

**In it:** 36 kinds and one more, 10 quick games with 3 variations each, 7 places, 5 path keepers, visitors, fairs, a burrow to furnish and an ending.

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
