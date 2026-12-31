You are reviewing the code of Hollowlight Camp, a small browser game in one file, game/index.html. Keep one fire alive through six nights in a dark wood.

How it plays: by day, chop wood, explore, rescue campers and build; by night, feed the fire and aim a lantern at what comes out of the dark. A trip is six nights, and it is saved at every dawn.
In it: 6 areas, 11 buildings, 10 friends, 6 roles, 18 dawn gifts, 24 keepsakes, 7 creatures, 3 bosses and the Hush, 5 trails, lasting upgrades, a true ending and an endless Long night.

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
