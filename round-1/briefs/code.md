You are reviewing the code of Sleepwalk Hotel, a small browser game in one file, game/index.html. Relight a sleeping hotel and wake nobody.

How it plays: tap where to go; tap a boiler, then tap again each time the needle is on gold. Keep out of the way of sleepwalking guests, and be back in the lift when the bell rings.
In it: 5 wings, 25 landings, 10 kinds of guest and 5 big ones with a rule each, 8 porters, 24 cards, a trolley of tools, 4 helpers, lost things to give back, an ending, and an endless lift after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first tap plays, and the first success is easy. No instructions stand before play.
- It will sit in a feed that is swiped up and down. Nothing in the game may need or answer to a drag, a hold or a scroll, and a finger that is taken away must cost the player nothing.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, no long dry spells, a guarantee under every random find, and the odds shown are the real ones.
- Something not reached yet is always in sight.
- A run ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
