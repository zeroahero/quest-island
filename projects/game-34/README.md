# Hill Tide

Surf hills that roll, on a front door.

**How it plays:** hold to press down the slope, let go to fly, slide sideways in the air to turn over. Slide and keep the thumb there for a long look. Come down in line with the slope and the line goes on; the line you rode glows behind you.

**In it:** 7 countries, each with its own ground, colors and things to run into (haystacks, grape vats, whirlwinds, chimney smoke, wind, ice, rainbows), 15 things to ride, 15 turns and landings to find, 56 dares, 8 kinds of weather, 10 passengers who give their hats, 7 people to race for a stripe on your scarf, small lives going on under the hills, folds to ride inside, 7 hills with names and faces, a mountain that has never moved, an ending, and night tides after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop. Keys: Space or down (hold), left and right (turn), Enter, Esc, M for sound.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens straight onto a hill, with no instructions. A drawn hand shows each new move once it is needed.
- Nothing uses up or down, so a swipe can always leave. A ride that is swiped away stands still until the next touch.
- A fall ends the line, never the ride. A dare gets a little easier each time it was tried and missed, and says so.
- The other riders are played by the computer. No real money, no streaks, no faked near misses.
