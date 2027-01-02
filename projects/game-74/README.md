# Two Spoons Make a Ladle

Put two alike together and refill Grandma's house

**How it plays:** tap a thing on the shelf, then another just like it: they rush at each other and become one bigger thing. Tap the drawer for more. Pale shapes in the room show what is missing; tap one to put the thing back. Keys: arrows and Enter, D (drawer), N (next room), W (wishbone), R (put back), B (book), M (sound).

**In it:** 88 things in 12 chains, 20 odd pairs, 9 rooms, 15 relatives who each remember one thing, 8 kinds of present, an ending on Sunday, and a street of neighbors after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Progress is saved in `localStorage`. No energy, no timers, no waiting, nothing to buy.
- Quick checks: `node test/check.mjs`
