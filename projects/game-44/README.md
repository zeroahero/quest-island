# Fifty Birds, Forty-Nine Chairs

Musical chairs in a jazz club for birds.

**How it plays:** the band plays and your bird walks round with the crowd. Hold to dawdle, let go to walk on. When the music stops, tap a chair before somebody else sits on it. The tune is honest: it only ends when all eight bulbs are lit, the drummer takes a breath first and the bass player looks up just before. A tap on a chair while the music plays is a feint: others run there.

While it plays there is a spotlight to keep up with, an about-turn, a cat on a chair or a waiter who moves one. Whoever goes out gets one try at the back door.

**In it:** 30 evenings in 8 clubs with rules of their own, 14 birds, 15 hats (8 of them won with dares), a band of 9, 10 regulars, 3 small games in the breaks, a dare for each evening, 24 photographs to be in, an ending, and shuffled evenings after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they run in Node.
- Made for a phone held upright; it also fills a computer window, with a mouse or the keyboard (space to dawdle and to sit, arrows to choose a chair, M for sound).
- The other birds are computer characters.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
