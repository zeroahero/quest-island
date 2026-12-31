# Half Past Cheese

A mouse family moves into a broken clock.

**How it plays:** tap or drag your mouse about an old clock, cut open floor by floor. Each day holds a few hours: work a shift of tiny thumb games, spend time with the little one, help a neighbour, or mend the clock.

**In it:** 8 floors, 5 jobs with 5 ranks, 20 small games, 16 things to do with a child who grows through 5 ages, 60 furnishings and 12 gifts, 6 neighbours with 4 chapters each, 12 visitors, 18 lost things, 4 seasons with a festival each, 12 hours to mend, 5 endings, and more families to follow.

- The whole game is `game/index.html`: one file, nothing to install, nothing from the internet. Open it in a browser.
- The rules are the first part of the script, from `/* SIM` to `/* END SIM */`, and run alone in Node.
- Made for a phone held upright; it also works on a laptop with a mouse or the arrow keys, space and enter.
- Progress is saved in `localStorage`.
- `node test/check.mjs` for quick checks and one whole game in the rules. `node test/balance.mjs 20` for many games by five kinds of player.

## What the design keeps to

- The first tap plays. Time in a day only moves when you do something, so a day waits as long as you like.
- Needs never punish. Low ones make you slow and silly; high ones pay a little more.
- No small game can be failed. One, two or three stars.
- The odds of a lost thing are shown from the same numbers the rules use, with a guarantee.
- The next day never starts by itself. No streaks, no loss for staying away, no real money.
- Everybody else in the clock is played by the computer, and the Book says so.
