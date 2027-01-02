You are reviewing the code of Five People, One Umbrella, a small browser game in one file, game/index.html. Five wooden toy friends walk home in the rain under one umbrella.

How it plays: slide sideways to walk, and they keep walking. Tap a friend, or their head below the street, to throw them the umbrella: you are then that friend. Hold to pull everybody in close, for a few seconds at most. Whoever is not covered gets wet; when more than half are soaked they vote to turn back. On the flooded streets the umbrella is a boat: slide to lean, tap to bail, hold to duck.
In it: 24 streets in 6 parts of town, 9 friends each with a habit and a use, 8 umbrellas, 35 moments for an album, an ending, and five storms for all nine friends afterwards. A second person can join on the same keyboard with one key.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It plays itself until the first press. None of that counts, is saved or makes a sound, and the first press starts cleanly.
- A swipe up or down must always be free to leave the game, so nothing uses up or down. `pointercancel` means the finger was taken away: nothing is done by it and nothing is lost.
- It is understood without reading. Each new move is shown once by a drawn hand.
- What goes wrong can be seen at least a second before, and has an answer.
- The same presses from the same start give exactly the same walk, on any machine, for any number of people. Any friend can be a person or the computer.
- The computer's friends are never said to be real people.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the street in progress.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
