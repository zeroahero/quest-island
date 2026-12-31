You are reviewing the code of Two Parts Thunder, a small browser game in one file, game/index.html. A smith mixes odd lumps and hammers what comes up.

How it plays: tap lumps into a pot (how many decides what it becomes, the share of each decides what it can do), hold the bellows and let go in the yellow, slide sideways to pour into a mould carried by a goose, hit each bump on the glowing metal when it is fullest, tap to dip it in water, and hand it over. Each lump makes its own kind of bump.
In it: 37 orders, 12 lumps, 7 kinds of thing, 66 alloys, 24 finds, 5 hammers, free making, an ending, and strange orders after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight into play, with no instructions. The first tap does something good and cannot go wrong.
- Only tap, hold and slide sideways. A swipe up or down must be able to leave at any moment: a press that becomes one is taken back, and the metal stands still until the next touch.
- Every order can be made from the lumps the player has by then. No order depends on luck, and a good eye does better than drumming.
- What a lump says about itself is what it does.
- Rewards vary, with no long dry spells. Something not reached yet is always in sight.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the piece being made.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is the first review of this game, so there is no earlier version. Ignore change.diff and base/, and read game/index.html whole.
