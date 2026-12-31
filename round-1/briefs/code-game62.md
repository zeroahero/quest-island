You are reviewing the code of Something Went Creak, a small browser game in one file, game/index.html. A child who can't sleep listens to the noises of an old house. Two noises, or two pairs, face each other in turns.

How it plays: tap one of three cards; each costs breath. Tap your own noise for a breath, hold it for a deep one, during which it takes half as much again. Tap a small one at the side to send it in. What the other side will do is chosen first and drawn. After a win, hold while the noise sounds and let go while it is still, and it comes along.
In it: 7 parts of the house with a rule each, 41 meetings, 32 noises, 61 things to do, 20 quirks, 14 people and animals, an ending, and the neighbours' houses after it.

Read the whole file. Leave `change.diff` and `base/` aside: this is the first look at this game and there is no earlier version. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- It opens straight into play, with no instructions. The first tap does something good and cannot go wrong.
- Only taps, holds and slides sideways. A swipe up or down must be able to leave at any moment: a press that becomes one is taken back and costs nothing.
- The others choose before the player does, never see the player's choice, and what is drawn of their plan is true.
- The number on a card is what it takes if nothing changes before it lands, and what a quirk or a part of the house says is what it does.
- Nobody is ever caught by luck: every noise that can come along does, once its meeting is won.
- What comes after a meeting is saved before it is shown, so closing the page never loses it. A meeting in progress comes back at the start of its turn.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
