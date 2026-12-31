# Wrong Side of the Light

Cut coloured glass and mend a dark town.

**How it plays:** tap a pane, then the place where it goes. Tap it again to turn it. Slide sideways and a cutting line moves across it; tap, and it breaks cleanly in two. Both pieces are real. Taking back is free. When the last pane is in, the sun goes through and the picture comes to life in the room.

**In it:** 8 houses with an idea each, 64 windows that a program has proved can be done and with how few cuts, 10 sorts of glass with marks of their own, 8 households who look different afterwards, a tower with a round window made of what was left over, and an ending.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop. Keys: left and right (choose a pane, or move the cut), up (turn), X (cut), down (the next place it may go), Enter (put in), U (take back), L (lamp), M (sound), Esc (town).
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
