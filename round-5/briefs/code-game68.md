You are reviewing the code of The River Keeps the Change, a small browser game in one file, game/index.html. You wash gold out of river sand.

How it plays: slide sideways to rock the pan. The wave takes the sand over the rim and the gold sinks; wild waves take the gold too. Tap to knock on the pan, which breaks lumps. When the pan is clean, hold on one of three patches of the bank to dig, and let go just above the rock: the nearer, the richer the next pan.
In it: 7 places up one river, each with one new thing about washing, 6 pans, 5 shovels, 31 lost things (6 that people are waiting for, 7 parts of a bath, 18 others), 7 people, an ending in which the last pan is washed the other way round, and endless play after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight into play, with no instructions. The first pan cannot lose gold.
- Only taps, holds and slides sideways. A swipe up or down must be able to leave at any moment: a touch that becomes one is taken back, and the water stands still until the next touch.
- Rewards vary, with no long dry spells and a guarantee under every random find. Something not reached yet is always in sight.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the pan in progress.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is the first review of this game: ignore change.diff and base/.
