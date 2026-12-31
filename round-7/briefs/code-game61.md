You are reviewing the code of Somebody Told Somebody, a small browser game in one file, game/index.html. This is the first review of this game: ignore change.diff and the folder base/, they compare it with nothing useful.

A mill in the cellar of a small town turns scraps of gossip into front-page news. A scrap falls in at the top and rolls along a belt. The player taps empty places and chooses one of three machines for each; every machine changes the number of people talking, how tall the tale is, or whether it burns. A tale taller than its limit bursts. A round switch sends scraps through part of the mill again. Three stories with enough people fill the front page and end the paper.
In it: 30 machines, 7 kinds of gossip with a rule each, 32 papers with a dare each, a book, an ending, and random cellars and a free mill after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight into play, with no instructions. The first tap does something good and cannot go wrong.
- Only taps, and a sideways slide on the switch. A swipe up or down must be able to leave at any moment: a tap that becomes one is taken back, and a game whose touch was taken away stands still until the next touch.
- What a machine's card says is what it does, and what a kind of gossip or a dare says is what is checked.
- No mill can leave the player stuck for good. Something not reached yet is always in sight.
- A paper ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the scraps on the belt.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too, using the whole window.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
