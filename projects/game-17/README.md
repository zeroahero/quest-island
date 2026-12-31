# Cork and Key

Toy duels in the attic at night.

**How it plays:** tap the floor and your wind-up toy runs there; stand still and it aims and shoots. Running uses up its spring and standing still winds it. Shots bounce off walls, and a line shows the bounce. Stay on one spot too long and a red ring closes round your toy: rivals aim better at it and their hits count for more, until you move.

**In it:** 14 rivals and pairs with habits to read, 5 big toys with rules of their own, 12 places, 27 things to carry with 18 changes to fit, 24 dares, 16 hats and 15 paints, duels of two against two, an ending, and a night ladder after it.

- The whole game is `game/index.html`: one file, no pictures or libraries, nothing from the internet. Open it in a browser.
- The rules are the first part of the script, from `/* SIM` to `/* END SIM */`. They never touch the page and run alone in Node.
- Made for a phone held upright and one thumb. It also works on a laptop: click, or arrow keys to run, Shift to hold the shot, Space for the trick.
- Nothing in it is dragged and nothing scrolls, so a swipe up or down is always free for the feed around it.
- Everyone you meet is played by the computer, and the game says so.
- Quick check: `node test/check.mjs`

## What the design keeps to

- It opens in the middle of the first duel. The first tap plays, and nothing is explained in words: a finger shows the first tap.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary. Every matchbox shows its real odds, never repeats a find, and has a guarantee under it.
- Losing gives a little and takes nothing. After two losses to the same rival, a friend lends you some extra tin.
- A duel ends cleanly. The next one never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
