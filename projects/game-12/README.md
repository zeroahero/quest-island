# Lost and Legged

Run off with the luggage that runs.

**How it plays:** tap a suitcase and you run to it and claim it. Tap your rug to bring it home, tap its brass to scoop it up. Tap again to hurry. Carry cases off from the other porters' round bays with the owner behind you, and slam your shutter in time.

**In it:** 6 halls with a rule each, 42 cases in 7 families, 10 porters with habits, 5 tag stickers, 56 jobs, 8 hall events, 6 tools, 12 ticket stubs to keep, 12 people who want their case back, an ending in three runs, and round trips after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the page, so they run alone in Node.
- Made for a phone held upright. Nothing is ever dragged or scrolled, so a swipe is always free to leave the game. On a laptop: click where to go, or arrow keys or WASD. Space dashes, or slams the shutter at home. E uses the tool, B opens the book, M is sound.
- All the other porters are played by the computer, and the game says so.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The first tap plays, the first case is free, and it always waits for you. No instructions: when a new player stands still, a hand shows where a tap does something.
- One rule for both sides: a dropped case trots home, and anybody can catch it on the way.
- Nobody is cleaned out. Thieves come one at a time, only when you have three cases or more, never while a panel is open, while you stand still for long, or while you are away.
- The chances in the book are read from the numbers the game draws with, guarantees included.
- Effects are sized to the success: small for small, huge only for a Legend or the ending.
- A hall ends cleanly. The next one waits until you walk in.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
