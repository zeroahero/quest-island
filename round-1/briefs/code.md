You are reviewing the code of Flop Works, a small browser game in one file, game/index.html. Brave rag dolls test your silly inventions.

How it plays: tap inventions to set them off. Hold a floppy volunteer and they go up; slide sideways to carry or swing them, and let go. Hold an empty spot to make somebody in the air tuck and spin. Three judges mark the spin, the height and the mess.
In it: 8 rooms with their own rules, 32 inventions, 70 test orders, 37 pages in the flop book, 11 volunteers, 17 hats, 6 kinds of visitor, a Grand Demonstration in 5 acts, and jobs without end after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first tap plays, with no words of instruction in front, and the first success is easy.
- It lives in a feed where a swipe up or down means "next game". On touch, no stroke up or down is needed or does anything, nothing scrolls up or down, and a touch taken away (pointercancel) loses the player nothing.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, no long dry spells, a guarantee under every random find, and the odds shown are the real ones.
- Something not reached yet is always in sight.
- A run ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- Slapstick only: no blood, wounds, pain, weapons or begging.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
