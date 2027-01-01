# The Parrot Said So

Obey the captain. Not the parrot.

**How it plays:** three things lie under your thumb: a rope (hold), a wheel (slide sideways) and a bell (tap). When the captain gives an order, do it. When it was the parrot, keep still, and tap any crew mate who is about to fall for it. The parrot learns: hats, red paint, hiding behind the laundry, saying it again. The captain changes the rules, and a flag shows each one.

**In it:** 34 watches in 7 seas, 8 large ones that end with everybody at once, long orders of several things, three surprises in the middle of a watch (something heavy on the rope, gulls on every hat, a song to sing back from memory), 16 finds from the deep, crackers for the parrot, gold and 28 things for the ship, a rough version of every watch, 9 crew mates with a good and a bad side, 24 tattoos, 15 mishaps, 16 bottles, 5 endings, and after that endless water. One Breath ends at the first mistake, and Your Own Watch lets you make rules for somebody else.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it fills a computer window too. Keys: left and right arrows, B or space for the bell, hold R for the rope, 1 to 3 for the crew (1 to 9 for the gulls), T for what drifts by, C for a cracker.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
