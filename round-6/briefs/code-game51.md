You are reviewing the code of Whoever Yawns First, a small browser game in one file, game/index.html. A yawn flies about among Greek philosophers at an endless lecture, and whoever catches it falls asleep.

How it plays: tap as the ring closes on your head and the yawn goes to somebody else. Early is a weak answer, the last moment a hard one, holding bends it. Tap somebody, or slide sideways, to choose who gets it. It gets faster with every pass until somebody misses. The others are played by the computer.
In it: 7 halls with a rule each, 18 opponents with a weakness each, 32 debates, 10 people to be, 16 ideas carried two at a time, a wall to practise against, duels, an ending, and an endless symposium after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight into play, with no instructions. The first tap does something good and cannot go wrong.
- Only a tap, a hold and a slide sideways. A swipe up or down must be able to leave at any moment: a press that becomes one is taken back, and a debate whose touch was taken away hangs still until the next touch.
- The ring around the player's head and the sound agree with the moment that counts.
- What an opponent's note, an idea or a gift says is what the code does.
- Something new comes often, and something not reached yet is always in sight.
- A debate ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the debate in progress.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too and be filled edge to edge.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is the first review of this game. Leave change.diff and base/ aside: they hold nothing to review.
