You are reviewing the code of Anything That Floats, a small browser game in one file, game/index.html. A flooded family builds a raft from its own furniture and sails it to the sea.

How it plays: tap a thing on the shelf, tap a free place, and it is tied on (one rope each). Let go, slide sideways to shift the family's weight, tap bundles and neighbors to catch them, tap things to use them, hold one to untie it, tap what drifts away to fish it back.
In it: 8 stretches, 41 things, 11 people and animals, 24 pairs, 32 dares, forms for the lock-keeper, a book of boats, an ending by the sea, and other people's houses after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first tap builds, and the first ride is easy. No instructions: a drawn hand shows a move once, when it is needed.
- The raft floats, tips and breaks because of what it is made of and where things are.
- A wreck keeps what was picked up and gives a bundle, and the same stretch gets kinder after each wreck.
- Rewards vary, with a guarantee under the random finds, and nothing is presented as nearly won when it was not.
- Nothing uses up or down. A touch taken away by the page leaves the raft standing still until the next touch.
- No daily streaks, no loss for staying away, no real money.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the ride in progress.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too, and the game fills the whole window.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

Leave base/ and change.diff aside: this is the first review of this game, and there is no earlier version to compare with.
