You are reviewing the code of Nobody Ate the Cake, a small browser game in one file, game/index.html. A comic mystery made of torn paper.

How it plays: the lights go out at a party, and when they come back the cake is eaten. Tap guests and things to collect cards. Hold two cards together to catch a fib. Tap whoever fibbed to hear their secret, and say who ate it. Slide sideways to the next room.
In it: 7 parties with a trick each, 28 evenings and a last one, 24 guests with secrets, 28 finds, 7 evenings with few looks, an ending, and new evenings without end.

Read the whole file. The part between `/* SIM` and `/* END SIM */` holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first tap plays, and the first success is easy. No written instructions.
- Every evening has exactly one answer, and it can be worked out from the cards without guessing. Things are always true; guests may fib. At the Fib Club everybody fibs except the one who ate it.
- Accusing the wrong guest costs a flower, never the evening.
- What the game says it knows (ticks, crosses, "It was you!") is never more than the cards found so far prove.
- Only taps and sideways slides. Nothing answers to up or down, and a cancelled touch does nothing.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload keeps the evening in progress.
- A phone held upright with one thumb comes first; a computer window, with a mouse or keys, must be filled and work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is the first review of this game: there is no earlier version. Leave change.diff and the folder base/ aside.
