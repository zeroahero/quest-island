# Two Parts Thunder

Mix the ore, then hammer what comes up.

**How it plays:** tap lumps into the pot: how many decides what it becomes, which ones decide what it can do. Hold the bellows and let go in the yellow, slide sideways to pour after the goose, then hit each bump on the glowing metal when it is fullest. Dip it in the water and hand it over.

**In it:** 37 orders from people with odd wants, 12 lumps whose bumps each have their own manners (frost needs cracking, butter slides, echo comes back), 7 kinds of thing, 66 named alloys, 24 finds, 5 hammers, free making, six lost pieces of thunder, a storm to put back together, and strange orders without end after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also fills a computer window. Keys: Space, left and right, 1 to 9 and 0 for the lumps, M for sound.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens on the glowing metal with a bump already swelling, and no instructions. A drawn hand shows each new move once it is needed.
- Nothing uses up or down, so a swipe can always leave. The metal waits, and wakes at the next touch.
- Every order can be made with what the player owns, and no order depends on luck.
- A piece that comes out wrong is still taken or tried again. Nothing is ever lost.
- No real money, no streaks, no faked near misses.
