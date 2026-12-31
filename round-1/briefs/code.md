You are reviewing the code of Rag and Riddle, a small browser game in one file, game/index.html. Dig through clothes piles and pin an outfit that answers the riddle.

How it plays: vote for a riddle theme, flick through a pile of clothes and keep what you like, pin an outfit on a board against the clock to answer the clue words, rate the rivals' boards, and see each score explained. Ribbon points open a duel for the next venue.
In it: 6 venues, 176 pieces, 61 themes, 9 rivals, 12 perks, 8 house rules, 57 goals, 5 duels, a final of three boards and open play afterwards.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first tap plays, and the first success is easy.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, no long dry spells, a guarantee under every random find, and the odds shown are the real ones.
- Something not reached yet is always in sight.
- A run ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
