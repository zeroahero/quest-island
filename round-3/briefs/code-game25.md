You are reviewing the code of Sorry About the Town, a small browser game in one file, game/index.html. A small beast is loose in a model village of card and glue.

How it plays: tap a house and the beast runs into it. Slide sideways to walk, hold and let go for a big one. Whatever falls knocks over what stands beside it. The beast grows and picks one of three parts each time. In the evening everybody glues the village back together, and the beast can help.
In it: 7 places, 24 parts with 12 pairs, 3 kinds of defence, an express train, 3 visitors from the garden, 9 buildings to help with, 40 dares, 6 presents, a photo album, an ending with 4 texts, and another egg.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first tap plays, and the first success is easy. No instructions in words.
- The sun moves only when the beast acts: one for a bump, two for a big one. Walking and looking are free. The village answers actions and never a clock.
- The game lies in a feed that is left by swiping up or down. A stroke up or down is never the game's. A finger taken away in the middle of anything (`pointercancel`) costs nothing.
- Effects are sized to what happened: small for small, huge only for rare.
- What a part, a pair, a dare or a present says is what it does.
- Nobody is hurt.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload in the middle of a day keeps what had fallen and the daylight.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

Ignore change.diff and base/: there is no earlier version of this game to compare with.
