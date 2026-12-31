You are reviewing the code of Please Do Not Fold, a small browser game in one file, game/index.html. There is no earlier version of it: leave change.diff and base/ aside, they say nothing about this game.

How it plays: a card battle against the computer. A tap lifts a card, a second tap plays it. Creatures have power and health, strike once a turn and are struck back; the person behind them can only be struck when no creature stands in front, or by one that flies. Each creature brings a sheet of its colour every turn, and sheets pay for cards. One card a turn can be thrown in the basket for sheets. "Done" gives the turn away.
In it: 60 cards in six colours, 28 people on seven floors, 10 places that change a rule, 12 things for the desk (one of two after each of the first six floors), a deck of 16 to 20 cards, an ending, and a harder second round with everybody.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules, the people and the computer's play; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight on a table, without instructions. The first touches cannot go wrong.
- What a card says is exactly what it does.
- The computer plays by the same rules and does not look at the player's hand.
- Cards won are chosen openly from three. No packs, no real money, no daily streaks, no loss for staying away.
- An average player should reach the ending in about 40 to 60 minutes. Say what in the rules or numbers makes it longer or shorter, and whether any person, card or thing for the desk is far too strong or useless.
- It becomes a page in a feed that is left by swiping up or down. Nothing in the game may use such a swipe. A touch that becomes one ends in `pointercancel`, and then nothing may have been done or lost.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is old or damaged. A reload loses at most the move being made.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
