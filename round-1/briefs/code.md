You are reviewing the code of Cork and Key, a small browser game in one file, game/index.html. Toy duels in the attic at night.

How it plays: tap the floor and a wind-up toy runs there; stand still and it aims and shoots. Running uses up its spring and standing still winds it. A finger that stays down keeps the shot until it lifts. Shots bounce off walls.
In it: 14 rivals and pairs, 5 big toys, 12 places, 27 things to carry, 24 dares, duels of two against two, an ending, and a night ladder after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens in play: the first tap plays, the first success is easy, and nothing is explained in writing at the start.
- It will sit in a feed that is swiped up and down. A swipe up must be able to leave at any moment, so nothing in the game may be dragged up or down or scrolled, and a touch that turns into a swipe must do no harm.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, no long dry spells, a guarantee under every random find, and the odds shown are the real ones.
- Something not reached yet is always in sight.
- A duel ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
