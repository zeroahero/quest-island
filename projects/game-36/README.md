# One Lump Too Many

A polite duel over one full teacup.

**How it plays:** you and a guest add to the same cup in turn. Hold to pour, let go to stop. Whoever makes it run over has to say sorry. The best you can do is leave no room at all.

**In it:** 8 houses with an odd rule each, 32 guests with a face and a flaw, 12 cups, 14 things to add, 8 manners, 32 dares, 8 house parties, 9 teapots, an ending, and seasons of letters after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules are the first part of the script, up to `/* END SIM */`. They never touch the page and run alone in Node.
- Made for a phone held upright; it also works on a laptop with a mouse, or with the space bar and the arrow keys.
- Progress is saved in `localStorage`. The guests are played by the computer.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens on the cup. No instructions; a drawn hand shows each move once.
- The tea looks the same for the same amount, always. How far it bulges, how it trembles and the beads at the rim are all there is to read. The guests judge from the same thing and know nothing more, which the quick check proves.
- Nothing uses up or down.
- Odds shown are the real ones, with their guarantee. No streaks, no loss for staying away, no real money, no faked near misses.
