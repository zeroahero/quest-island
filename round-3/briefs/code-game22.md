You are reviewing the code of Rooms for Nobody, a small browser game in one file, game/index.html. You keep a house for forgotten imaginary friends.

How it plays: somebody knocks with a drawing from their child. Compare the two, tap what looks odd, and let them in or send them away. Then decide who lives beside whom: what one gives, the neighbours get, and each likes one thing and minds another. Every evening they pay by how they feel. Small jobs take one movement each, and at night footprints are followed with a lamp.
In it: 36 friends with stories in three parts, 10 impostors, 24 kinds of room, 8 jobs, 12 letters, 16 found things, a locked room with five locks, an ending, and a second street with a different rule for neighbours.

Read the whole file. The first part, from `/* SIM` to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first tap plays, and the first success is easy. No written instructions; a drawn hand shows the move.
- The door is fair: an impostor always differs from the drawing in something that can be seen and tapped, and a real friend never does unless the drawing is marked THEN and its back explains it.
- The faces shown before a move are the ones the evening pays by.
- Effects are sized to the success. Rewards vary, no long dry spells, and something not reached yet is always in sight.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- A finger that goes straight up or down is never used, because the page around the game needs it. A pointercancel always lets go.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the job or the footprints in progress.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is the first review of this game. Ignore change.diff and base/: there is no earlier version to compare with.
