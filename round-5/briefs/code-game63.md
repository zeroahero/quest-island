You are reviewing the code of They Are Moving Out Upstairs, a small browser game in one file, game/index.html. The neighbors above a café are moving out, and everything they own comes down on the terrace. You are the waiter: save the coffee, mind the piano.

How it plays: slide sideways, or rest a finger, and the waiter runs there. Tap to use the one thing carried. Catch what breaks, get out from under what is heavy, and push a mattress to where the piano will land.
In it: 35 evenings in 7 households, each with a move of its own, and one last visit; 32 falling things, 48 meetings between them for the book, 12 things to carry, 10 small habits, 8 guests with wishes, a dare for every evening, an ending, and evenings without end after it. Losing makes the next try easier.

Read the whole file. The first part, from `/* SIM` to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight into play, with no instructions. The first thing waits in the air until somebody slides, and the first move does something good.
- Only slides sideways, holds and taps. A swipe up or down must be able to leave at any moment: a touch that becomes one early is dropped, `pointercancel` lets go and does nothing else, and coming back the game stands still until the next touch.
- Everything that falls gives a sign first, and the sign always means the same. Somebody who reads the signs comes through: there is always a place to stand that can be reached in time.
- What a thing to carry, a habit, a guest or a dare says is what it does.
- Rewards vary, with no long dry spells. Something not reached yet is always in sight, and every meeting in the book can really happen.
- An evening ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses. Nobody is hurt.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the evening in progress.
- A phone held upright with one thumb and a computer window with a mouse or keys must both work, and both are filled.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is the first time you see this game. Leave change.diff and the folder base/ aside: they say nothing about it. The name of the review differs from the game's number, and that is as it should be.
