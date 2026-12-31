You are reviewing the code of Exit, Pursued by a Rook, a small browser game in one file, game/index.html. Small chess on a paper theatre stage.

How it plays: tap an actor and the squares it can reach light up; tap one and it goes. Take the rival Lead to win. If you have no move that keeps your own Lead safe, you lose. The computer plays every rival.
In it: 18 actors, 11 of them with moves chess never had; 6 theatres whose stage takes part (trapdoors, waves, a turntable, fog, tomatoes); 36 scenes (fights, auditions made of small positions, posters with one answer, last stands, ways out), an opening night in three acts, an ending, and a tour with drawn casts; 7 rival directors; dresses and thrown hats.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens in play, with no written instructions. The first tap plays, and the first success is easy.
- A move is praised only when the same search that plays the rivals has shown it to be good (`judge`). Effects are sized to the success.
- A player can always see what a move would risk, take a move back, and ask for a hint, for nothing.
- Rewards vary, no long dry spells, a guarantee under every random find, and the odds shown are the real ones.
- Nothing is done with a stroke up or down, and no panel scrolls: such a stroke belongs to the feed this game lives in, and what its first touch did is put back (`letGo`).
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload keeps the scene in progress.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, moves that come out differently from what was lit up, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is the first review of this game. Ignore change.diff and base/: there is no earlier version to compare with.
