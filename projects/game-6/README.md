# Wake the Quiet

Wake seven silent islands with the music you carry.

**How it plays:** drag to move; your instrument plays by itself near stuffed creatures. Two skills and a dodge do the rest. Quests lead to a boss, then a tram to the next island.

**In it:** 7 islands, 7 bosses, 14 instruments, 5 stats with 15 perks, 21 creatures, 21 lost notes, an ending, encores and an endless stage.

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
