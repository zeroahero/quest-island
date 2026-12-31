You are reviewing the code of Terribly Overdue, a small browser game in one file, game/index.html. A chase through a library, seen from behind.

How it plays: you run by yourself. Tap leaps, hold slides low, a sideways slide steers and arms a turn at the next crossing. Leap, slide, leap builds speed. Fallen friends are scooped up into a tower on your back and dropped at lamps.
In it: 6 floors of 4 rounds, 12 kinds of hunting book with one rule each, 6 bosses, 11 pages to run as, 25 things to wear, 9 words to spell, 72 stamps, an ending and endless night shifts.

Read the whole file. The part between `/* SIM` and `/* END SIM */` holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first touch plays, with no instructions, and the first success is easy.
- Each hunter can always be escaped by the rule it shows.
- It sits in a feed: up and down belong to the feed. A swipe up at any moment must be let go of at once and must not lose anything.
- Losing makes the next try kinder. A round ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the round in progress.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
