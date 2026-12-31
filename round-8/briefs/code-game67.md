You are reviewing the code of Mind Your Own Floor, a small browser game in one file, game/index.html. There is no earlier version of it: leave change.diff and base/ aside, they say nothing about this game.

How it plays: a small war in real time against the computer. A tap on floor that is not yours sends the animals there, and they turn it over. A tap on your own floor opens a row of things to build. Fountains pay, land pays a little, houses fill with animals. Goose beats dog, dog beats fox, fox beats goose. A night ends when a home falls or at sunrise, when more floor wins.
In it: 22 nights in 8 houses with a rule each, 9 animals, 4 other buildings, 6 tools, an improvement for each of the 19, 7 kinds of dare, an ending, and random floors after it.

Read the whole file. The first part, from `/* SIM` to `/* END SIM */`, holds the rules, the nights and the computer's play; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight on a night, without instructions. A drawn hand shows a new move when it is needed.
- What a card says is exactly what the thing does.
- The computer pays the same prices, gets the same income and sees no more than the player would. Every floor is the same from both ends. After a lost night it is a little slower, and the game says so.
- No real money, no daily streaks, no luck in what is won, no loss for staying away.
- An average player should reach the ending in about 40 to 70 minutes. Say what in the rules or numbers makes it longer or shorter, and whether any night, animal, building or tool is far too strong or useless.
- It becomes a page in a feed that is left by swiping up or down. Nothing in the game may use such a swipe. A touch acts when it lands; one that becomes a swipe ends in `pointercancel`, and then what it did must be undone and nothing lost.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is old or damaged. A reload loses at most the night being played.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
