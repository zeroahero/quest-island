You are reviewing the code of One Ball of Wool, a small browser game in one file, game/index.html. Knit a small world out of one ball of wool, and keep the moths off it at night.

How it plays: tap the ball to pull out patches, choose one, tap a glowing place to sew it on. What lies beside what decides what it pays, and some neighbours turn into something new. When the day's pulls are used up, tapping the moon starts the night: tap moths, paws and burrs to shake them off, hold loose threads and wet patches, tap damaged patches to mend them. Every fourth night a big visitor comes who can be outwitted.
In it: 7 yarns, 36 patches from the ball and 25 made ones, 10 creatures who help, 9 tools, 7 visitors, an ending, then three more squares with other rules, or the same world going on.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first tap anywhere plays, and the first success is easy. No written instructions: a drawn hand shows a move nobody has made yet.
- The number on a place is what it pays, and the star is true. What comes out of the ball is seen before as bumps in the wool.
- The evening shows where the night will come from. Nobody is hurt, the first square cannot be lost, and lost patches leave their wool.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, no long dry spells, a guarantee under every random find, and the odds shown are the real ones.
- Something not reached yet is always in sight.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- It lives in a feed that is swiped up and down: nothing in the game uses up or down, and nothing scrolls. A touch that becomes a stroke up or down in its first quarter of a second, or that ends in pointercancel, must undo what it began and lose nothing.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload in the middle of a night goes on with that night.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is the first review of this game. Ignore change.diff and the folder base/: they do not belong to it.
