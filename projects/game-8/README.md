# Rag and Riddle

Dig through clothes piles and pin an outfit that answers the riddle.

**How it plays:** vote for a riddle theme, flick through a pile of clothes and keep what you like, pin an outfit on a board against the clock to answer the clue words, rate the rivals' boards, and see each score explained. Ribbon points open a duel for the next venue.

**In it:** 6 venues, 176 pieces, 61 themes, 9 rivals, 12 perks, 8 house rules, 57 goals, 5 duels, a final of three boards and open play afterwards.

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
