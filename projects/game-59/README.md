# Storks, Please Hold

Traffic control for storks, one at a time.

**How it plays:** everything that flies comes past your tower and circles at a lamp. Tap a flyer and it flies on; tap it before it gets there and it sails straight through. Only one fits in each piece of sky, so somebody always has to wait. Crowns go first, then whoever is latest: the one with the small flag. A wrong order spills a sip of tea, a tangle spills three, and when the tea is gone the shift is over.

**In it:** 36 shifts in 7 towers that each change the game (ponds with one way in and out, a washing line, fog, a weathercock, lamps short of oil, fireworks), 8 skies, 16 flyers with habits, 12 things for the window sill of which three can be used, 20 finds, a poster drawn from every shift, an ending, and two new skies to choose from after it. Landings bring stamps, and stamps build a street that stands in every sky. Golden parcels melt when they wait, nine passers-by like a hello, and each tower opens in the evening once its shifts are done.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; on a computer the sky and every menu fill the window. Keys: left and right (choose, on every screen), Space (tap), H (hello to whoever drifts past), V (weathercock), M (sound), Esc (towers).
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens on a stork that wants to land. A drawn hand shows each new move once it is needed. No instructions.
- Only taps, so a swipe can always leave. A tap that turns out to be a swipe is taken back.
- The way ahead is painted in each flyer's colour, so what happens next can always be seen: foresight, not speed.
- After a lost shift everybody is a little more patient, and the game says so.
- Three marks for a shift: circle (everybody down), triangle (nobody very late), square (no tea spilled). Any of them can be fetched later.
- No real money, no streaks, no faked near misses. Nobody falls: feathers fly, and they go round again.
