You are reviewing the code of Bury a Teaspoon, a small browser game in one file, game/index.html. A flower bed where anything buried grows.

How it plays: tap bare earth to bury what is in hand. Hold a shoot to water it and let go when the water reaches the sleeping thing below. Tap the grown plant to pick it. Two plants side by side can cross into a new one. Drag sideways to walk along the bed.
In it: 24 things to bury, 41 crosses, 5 stretches of bed, 5 neighbours who ask for things, 4 visitors, 6 kinds of weather, 8 tools, 5 pieces of a label, a locked box, an ending and a second bed after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight into play, with no instructions, and the first success is easy.
- Nothing in it uses up or down. An up or down swipe belongs to the app around it: it leaves the game at once, whatever is happening, and costs the player nothing.
- Nothing dies, and staying away loses nothing. For somebody coming back, time stands still until the first touch.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, no long dry spells, and every story order can always be fulfilled with what the player can get.
- Something not reached yet is always in sight.
- What the words say a plant, tool or order does is what it does.
- No daily streaks, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is the first review of this game. If you were given change.diff or a base/ folder, leave them aside: there is no earlier version to compare with.
