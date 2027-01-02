You are reviewing the code of The Glacier Is Running Late, a small browser game in one file, game/index.html. A village was built on a glacier by mistake and is on its way to the sea.

How it plays: it goes on by itself. Tap a thing in the ice: the nearest loose button pops off and a crack runs through that thing and on, freeing what it meets. Slide sideways to look along the glacier. What is found most decides which house the village builds. Now and then there is a small choice.
In it: 60 things, 25 villagers, 30 houses, 9 landscapes, an ending at the sea, and another glacier after it with one thing kept.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- Left alone, it reaches the sea in 60 to 90 minutes. Helped, in about half of that.
- Every tap on the ice does something while there is a loose button, and a crack frees at least one thing.
- No choice is urgent. A question waits, and the village answers it itself after a while, but not while its card is open.
- Nothing bad happens while the player is away, and nothing is given for being away. When the page is hidden, everything stops.
- For a newcomer the game plays itself until the first press, silently, and saves nothing; then they go on from the picture on the screen. On its own page, somebody with a save goes straight on in their own village, which lives and is saved without a press. Inside the feed, `demoStart()` is called for them too, and `demoEnd()` gives them their village back.
- It lives in a feed where a swipe up or down means "next game". On touch, no stroke up or down is needed or does anything, nothing scrolls up or down, and a touch taken away (pointercancel) loses the player nothing.
- It is kind to a battery: it draws less when little moves.
- No money, no prices, no daily streaks, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
