You are reviewing the code of Fourth Floor, Party of Three, a small browser game in one file, game/index.html. There is no earlier version of it.

How it plays: tap one flat, then the one next door, and the two people change places. Three alike next to each other on one floor have a party and leave, and those above move down. Each evening somebody wishes for something before dawn, which is a number of moves.
In it: 60 evenings in 6 buildings, 10 things to choose from on the way, an ending, then calm and wild evenings made up as they come.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules and the evenings; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight on a building, without instructions. Until the first press it plays itself, and nothing of that is saved.
- Parties need three alike on one floor. Above each other counts only on the iron stairs. None starts on the floor where the landlord stands.
- A party wakes sleepers beside it, and they then dance with anybody. A grump beside it stops his floor for a while, and joins in the second time. The baby sleeps after enough moves in a row without a party beside it. A dark flat gets light from a party beside it and can't take part before. A ghost walks one flat each move.
- Four or more stay until the next move, and then everybody beside them leaves too. Five also bring an elevator ride: a swap of any two flats.
- The clock goes back only when one party sets off the next with people who were in sight before the move.
- What the game's words say is exactly what it does. Please check every wish, every thing in the cupboard and every line of help against the code.
- Every evening can be done, there is never a board on which nothing can be done, and the ending can always be reached. At dawn nothing is lost, and the next evening opens anyway. An average player should reach the ending in about an hour. Say what in the rules or numbers breaks this.
- No real money, no daily streaks, no lives, no loss for staying away.
- It becomes a page in a feed that is left by swiping up or down. Nothing in the game may use such a swipe. A touch that becomes one ends in `pointercancel`, and then nothing may have been done or lost.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is old or damaged. A reload never loses or repeats a move.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
