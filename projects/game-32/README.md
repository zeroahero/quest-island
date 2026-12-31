# That Was Not a Lamp

Something in this house is only pretending.

**How it plays:** look at a room. The light goes out for a breath and comes back. Tap what has changed. Hold anywhere to look closer, slide sideways to follow it to the next room.

**In it:** 8 rooms, each with a trick of its own, 64 pretences for the book, 24 keepsakes, 6 lampshades, 4 other small pretenders, a creature that learns from how you look, an ending, and evenings of hiding after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit between `/* SIM` and `/* END SIM */` and run alone in Node.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
