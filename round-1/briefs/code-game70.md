You are reviewing the code of The Coats Are on the Bed, a small browser game in one file, game/index.html. A party, and all the guests' coats lie in one pile on the bed.

How it plays: tap a coat that has nothing lying on it, then tap the one with the same lining, and two people put them on and go home. Some linings belong to three coats. Undo is free, the lamp shows a pair, shaking the bed lays out what is left afresh.
In it: 80 piles at ten parties, 34 linings, 40 things left in pockets, an ending, and fresh piles without end after it. Some parties have a cat, caught scarves, coats that lie face down, or a ship that leans.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- Every pile can be finished. There is never a dead end without the game saying so, and undo or shaking always leads on.
- No clock and no losing. Help costs nothing but the brass button.
- What can be taken is what looks as if it can be taken.
- The first tap plays, with no words of instruction in front, and the first success is easy.
- Until the first press the game plays itself. Nothing of that counts or is saved, and it is silent.
- It lives in a feed where a swipe up or down means "next game". On touch, no stroke up or down is needed or does anything, nothing scrolls up or down, and a touch taken away (pointercancel) loses the player nothing.
- A pile ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
