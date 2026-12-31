# The Turnip Trick

A garden party where one guest is turning everyone into turnips.

**How it plays:** each round gives you a secret role. Guests watch, hide and point at the culprit; the warden catches the trickster; the trickster turns guests into silly objects while nobody is looking. A round lasts up to about 80 seconds, and everyone else is a computer character.

**In it:** 8 maps and a finale map, 3 roles, 10 twists, 6 knacks, 6 famous tricksters, 119 looks, 24 seals, 24 awards, a final party in three stages and new seasons.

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
