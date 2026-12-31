You are reviewing the code of Stand Perfectly Still, a small browser game in one file, game/index.html. You are a royal guard who may not move, and you play tricks on the row while nobody looks.

How it plays: hold a guard to play a trick on them, which grows through five steps. Let go to freeze before somebody looks. Tap the King to show him everything that is ready; several at once are worth far more. Let go too late and you must tap to hold your pose. Slide sideways to reach another guard.
In it: 7 days of 3 scenes, 6 watchers with a rule each, 45 tricks, 16 pairs, 8 fellow guards, 12 sleeve cards, 20 dares, 8 coats, an ending, feast days, and an hour as the Captain. The computer plays everybody else.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens on the game itself, with no instructions. A drawn hand shows each move once.
- Nothing uses up or down. In the first 250 ms of a touch, 8 px up or down lets go of it; after that only pointercancel does. Either way the player loses nothing, time stands still, and the next touch goes on. No pointer or touch event is held back.
- Everybody who can catch you warns you first, in time for a careful player.
- Being caught costs a few seconds and the trick in hand, never the scene.
- Effects are sized to the success. Every random find has a guarantee, and the odds shown are the real ones.
- A scene ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the scene in progress.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is the first review of this game. There is no earlier version: ignore base/ and change.diff, and review game/index.html as a whole.
