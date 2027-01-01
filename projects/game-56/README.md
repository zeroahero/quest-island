# Heating Included

A dragon in the cellar heats the flats.

**How it plays:** hold on somebody who is cold: the dragon breathes in and the warmth climbs up the room. Let go in the stripe of gold and it runs up the pipe. Tap a window to shut it, tap the dragon when he needs you. On flights, slide sideways to steer and hold to climb. Keys: arrows choose a room, Space (hold and let go), W window, P pat, M sound.

**In it:** 34 evenings in 8 parts of the house, each with a rule of its own, blizzards, soot, ice, a cat and strays at the window, a big breath that warms everybody, sparks and a shop, a cellar that fills up, 24 tenants with a story, 5 dragons he can become, 14 night flights of 4 kinds, 7 repairs, 8 things in the coal, 9 things carried home, an ending, and a new egg after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and run alone in Node.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens on the house, with no instructions. A drawn hand shows each new move when it is needed.
- Nothing uses up or down, so a swipe can always leave.
- Nobody dies of cold, nothing suffers while you are away, and an evening that went badly is tried again a little milder.
- No real money, no streaks, no faked near misses.
