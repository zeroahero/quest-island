# Breathe Out Slowly

Blow glass that keeps what you breathe.

**How it plays:** hold to breathe into the glowing glass, slide sideways to turn it, tap to put it back in the fire. Turned fast it grows wide, left alone it hangs long. Fill the shadow on the wall, then press the mallet to knock it off the pipe.

**In it:** 41 orders from 14 customers who come back, 8 benches with one new thing each (tongs, a hot rod for handles, a colour pot, pincers that twist, glass in glass, a mould, sand that sings, a second breath), 12 kinds of sand that behave differently, 40 other uses for a glass that came out as something else, a shelf by a window with the light of the real time of day, free blowing, a dark lighthouse that needs eight rings, an ending, and strange orders without end after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also fills a computer window. Keys: Space (breathe), left and right (turn), Enter (fire), T and Y (tools), K (mallet), Esc, M for sound.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens straight on the pipe, with no instructions. A drawn hand shows each new move once it is needed.
- Nothing uses up or down, so a swipe can always leave. The glass stops sagging until the next touch.
- One small model of heat, weight, turning and breath makes every shape. The shadows are made by the same model, so every one can be reached, and no order depends on luck.
- A failed glass is still a glass: somebody finds a use for it. A third try is always taken as it is.
- No real money, no streaks, no faked near misses.
