You are reviewing the code of The Dough Started It, a small browser game in one file, game/index.html. Ignore base/ and change.diff: there is no earlier version of this game.

Two oven mitts against bread dough that somebody forgot overnight and that has risen.

How it plays: tap left or right to punch on that side. Hold to guard while a heavy blow gathers, let go to throw it. Slide sideways to lean away. The dough swells where it is about to hit. Light dents rise again, heavy blows flatten them for good. Three times flat and the dough is baked; three times flat, or not up by ten, and you have lost. Three rounds of 45 seconds, then it goes on points.
In it: 24 opponents in 7 places with a rule each, 8 pairs of mitts, 12 habits (two at a time), a gift to choose after each win until all 19 are out, 3 marks for each opponent, an ending, and nights with two twists after it.

Read the whole file. The first part, from `/* SIM` to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first touch does something good, and the first success is easy. No instructions in words: a drawn hand shows a new move once.
- Each opponent can be read. What `tell` says of an opponent is what the rules and the drawing do. The red shine comes before every true blow except the rattle, and never before a pretended one.
- What a pair of mitts, a habit, a place or a mark says is what it does.
- Skill decides: pressing without looking should not win. Say, from the numbers in the rules, whether you find it too easy or too hard, and for whom.
- The game lies in a feed that is left by swiping up or down. A stroke up or down is never the game's. A finger taken away in the middle of anything (`pointercancel`) throws nothing and costs nothing. After coming back it stands still until a touch.
- Nobody is hurt. No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the bout in progress.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
