# Terribly Overdue

Run from wild library books, carry friends out

**How it plays:** you run by yourself. Tap to leap, hold to slide low, slide a thumb sideways to steer and to take corners. Scoop up fallen friends and carry them to a lamp: the taller the tower on your back, the more it pays and the slower you are.

**In it:** 6 floors, 24 rounds, 12 kinds of wild book, 6 bosses, 11 pages to run as, 25 things to wear, 9 words to spell, 72 stamps, an ending and night shifts without end.

- The whole game is `game/index.html`: one file, nothing to install, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, between `/* SIM` and `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse or the keyboard (arrows or WASD, space).
- Nothing in it uses up or down on a touch screen: that belongs to the feed.
- Progress is saved in `localStorage`.
- Quick check: `node projects/game-21/test/check.mjs`

## What the design keeps to

- No instructions. The first touch starts the run; a hand shows each move the first time it is needed.
- Every wild book has one rule. Losing to one shows that rule, with its picture.
- Losing often makes the next try kinder: more helpers and slower books.
- A round ends cleanly. The next one never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses, nobody is hurt.
