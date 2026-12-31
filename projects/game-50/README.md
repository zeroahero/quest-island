# The Picnic Will Go Ahead

One blanket, one trifle, all the weather.

**How it plays:** slide sideways to pull the picnic blanket to a better place, or tap where it should go. Tap a guest and they do what they can: Father holds the umbrella, Poppy throws a bun, Grandmother glares, the dog digs. Tea is only poured while the blanket lies still. The picnic went ahead if there is trifle left when the weather is over.

**In it:** 32 picnics in 8 places, 22 kinds of weather with a fair sign before each, 40 meetings between them to find for the book, 8 guests of whom four come along, 24 things for the basket, a dare for every picnic, an ending, and weather without end after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Fills a phone held upright and a computer window alike. Keys: left and right, 1 to 4 (guests), Space (whoever leans forward), M (sound), Enter, Esc.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens straight onto the picnic. A drawn hand shows each new move once it is needed. No instructions.
- The ground is a small true model: water and lava run downhill, fire follows grass and wind, cold makes ice, holes stay holes. So one weather can be used against another.
- Signs come first and always mean the same. The dog looks towards the safest place.
- Only slides sideways and taps, so a swipe can always leave.
- After a lost picnic Mother makes a bigger trifle, and the game says so.
- No real money, no streaks, no faked near misses. Nobody is hurt: they come back wet and offended.
