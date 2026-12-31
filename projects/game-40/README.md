# Population Forty-One

Rule a very small country. The king is out.

**How it plays:** somebody asks for something. Slide left or right (or tap a stamp) and it happens at once, in the country behind them. Tap people to hear what they think: from then on they show it while you lean.

**In it:** 41 people with likes, a dislike and a grudge, 113 situations and 41 quarrels, 31 laws whose traces stay, 12 buildings, 6 special events and a vote, 70 stamps with rare misprints, 6 terms, 4 endings, and then the next generation.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse or the arrow keys. Nothing uses an up or down stroke.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
