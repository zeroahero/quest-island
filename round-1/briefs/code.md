You are reviewing the code of The Empty Plinth, a small browser game in one file, game/index.html. Park statues brawl for the best spot.

How it plays: tap to strike, and the statue rushes in by itself. The last hit of a chain pops a foe up; flick sideways to smash it through the wall. Hold to guard, drag sideways to run. One button is the statue's special, another turns it giant.
In it: 10 statues, 7 places that break, 15 kinds of foe, 6 bosses, 28 bouts, 24 carvings, 16 finds, 30 tricks, an ending, harder nights and an endless lawn.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight in the fight, with no menu or instructions in front. The first tap plays, and the first success is easy.
- It will sit in a feed that is scrolled up and down. No up or down movement of a finger may do anything in the game, nothing may scroll, and a finger the feed takes away in the middle of a gesture must do no harm.
- Every blow that comes is shown first. Effects are sized to the success.
- Rewards vary, no long dry spells, a guarantee under every random find, and the odds and percentages shown are the real ones.
- A bout ends cleanly, and the next never starts by itself. Losing costs nothing.
- The computer plays the others, and the game says so.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- `save`, `pause` and `resume` can be called by the feed at any moment, more than once.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
