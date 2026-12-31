# Fishing for Tuesday

Someone dropped Tuesday. Fish the sky for it.

**How it plays:** hold to aim, let go on the glow, tap on the bite, then hold and let go to keep a hoop round a wriggling catch until it is in the boat.

**In it:** 8 skies with a rule each, 48 catches, 8 big ones, 32 letters, 7 rods, 6 lines, 8 baits, 12 charms, 17 kites, derbies, an endless line, an ending.

- The whole game is `game/index.html`: one file, no pictures, nothing to install, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and run alone in Node.
- It opens straight into the game: a hand shows the first cast, no words. Nothing is swiped or scrolled up or down, so that stroke is free for the feed.
- Made for a phone held upright. On a laptop: mouse, or the space bar.
- Progress is saved in `localStorage`.
- Quick check: `node projects/game-11/test/check.mjs`

## What the design keeps to

- The first tap plays, and the first catch cannot get away.
- Each catch moves in its own way, so a reel is won by watching, not by numbers.
- A lost catch costs only that catch. Big ones get a little easier after every loss, and the game says so.
- Odds shown are read from the numbers the game uses, and every random find has a guarantee.
- The other anglers are played by the computer, and the game says so.
- No real money, no daily streaks, no loss for staying away, no faked near misses.
