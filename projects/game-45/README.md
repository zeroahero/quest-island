# Anything That Floats

Sail away on the furniture.

**How it plays:** the river has come into the house. Tap a thing, tap where it goes, and it is tied on. Let go of the rope and slide sideways to shift the family's weight. Tap a bundle to catch it, tap a thing to use it, hold one to untie it.

**In it:** 8 stretches of river that end in something large, 41 things to sail on, 11 people and animals who come along, 24 pairs that get on with each other, 32 dares, 3 forms to fill in for the lock-keeper, a book of the boats that made it, an ending by the sea, and other people's houses after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright, and it fills a whole computer window too. Keys: 1 to 9 (pick or use a thing), Enter (tie on, let go, catch), left and right (weight, shelf), Esc, M for sound.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens straight into the flooded house, with no instructions. A drawn hand shows each new move once it is needed.
- Nothing uses up or down, so a swipe can always leave. A raft that is swiped away stands still until the next touch.
- What the raft is made of really decides how it floats: every thing has weight, lift, size and a place, and the ropes that carry too much fray and snap.
- A wreck keeps the buttons and still gives a bundle. After each wreck the same stretch gets kinder, and the card says so.
- No real money, no streaks, no faked near misses.
