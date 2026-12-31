You are reviewing the code of Peas at Large, a small browser game in one file, game/index.html. A crowd of escaped peas rolls along the supermarket shelves to the garden.

How it plays: hold and slide sideways to steer the crowd. It rolls and shoots by itself. Labels across the shelf add, multiply or take away peas, and act on each pea that goes through. Vegetables and price guns stand in the way.
In it: 7 aisles, 42 runs, 7 big ones, 7 helpers and sprouts, 5 sauces, 6 upgrades, 12 toppings, a list of 24 things to do, 6 runs with a twist, an ending, and an endless stocktake after it.

Read the whole file. The first part, from `/* SIM` to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first touch plays, with no instructions, and the first success is easy.
- A label does exactly what it says to each pea that goes through it.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, no long dry spells, a guarantee under every random find, and the odds shown are the real ones.
- Something not reached yet is always in sight.
- A run ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- Nothing in the game uses a move up or down, and no panel scrolls: a swipe up leaves the game at once. It freezes the run and changes nothing.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the run in progress.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

There is no earlier version of this game. Leave base/ and change.diff aside.
