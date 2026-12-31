NOT READY

Finished by its builder and tested to its ending. Left to do: an outside review, and the fixes from it.

# Wet Paint, Good Morning (game-28)

## Run it and test it

- Open `projects/game-28/game/index.html`. Nothing to install.
- Quick check: `node projects/game-28/test/check.mjs` (also mixes every colour that is asked for, in the nights and three years of seasons).
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload with paint in the bowl, the sound button.

## Who has looked at it

Only the builder, with bots and pictures. No reviewer, no person and no real phone yet, and nobody has heard the sound.

- Rules in Node: somebody who mixes well scores 95 on average, an average player about 90, a careless one about 84. Counting only the moves, the eight nights take 19 to 22 minutes; with looking, comparing and doubting, 35 to 50 is a guess.
- Somebody who sees no colour, with only the marks and the two needles: 98 on average, 155 of 156 drops.
- Browser bots with real touches played from a new save to the ending at 390 x 844, at 1280 x 800, and at 360 x 640 with edges of 50 and 140 pixels, clock sped up, with strokes up, touches taken away in the middle of a pour, and reloads. No page errors, nothing lost.
- In a throwaway copy of the feed its own tests passed (phone, small, life, two wanders), and a flick up left at once from eleven moments: mixing, from a pot, while pouring, two menus, while painting, a result, the evening, the night's card, the ending and the last card.
- Damaged saves of six kinds, blocked storage and reduced motion were tried.

## What is still weak

- Sound was written, never listened to. Smoothness on a real phone is unproven.
- How long people need is a guess.
- The rival's number is set beforehand; the weasel does not really mix.
- A lamp-lit colour can be matched by the needles alone, which are not fooled by the lamp.

## What must not change

- The save key and `v: 1`; the ids of nights and jobs; the order of `POTS`, `BRUSHES` and `FINDS`. Saves refer to them.
- The job ids are also the names of the shapes in `PICS`, and `@` washes and customers' coats (`wear`) point at them.
- `judge()` must stay the only place a number comes from, and `mixLin()` the only place a colour comes from: the bowl uses the same sums, spot by spot.
- The odds text reads `FIND`, the same numbers `dig()` uses.
- No up or down moves and no scrolling, or the feed can no longer be left from anywhere.
- No real money, streaks, timers, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, one script in one closed function. Nothing global.

**Script, in order:** rules (`addTo`, `stirIt`, `judge`, `NIGHTS`, `seasonNight`) · shapes, customers, finds and words · sound (`SND`, `music`) · saving (`mend`, `D`) · pictures (`Pic`, `lay`, `figure`) · the table (`size`, `flow`, jobs, fingers, wall) · drawing, cards, the book, the loop.

**For the feed:** `projects/game-28/feed/` holds the `own.json` and `own.js` that were tried. `save()`, `pause()`, `resume()`, `setMute(true or false)`; `told()` gives one line on how it is going.

**Saving:** `localStorage` key `wet-paint-1`, one object with `v: 1`, sound choice included, about 12 KB at the ending. Saved after every touch, when hidden and on page close. The bowl is saved too.

**What must stop:** `pause()` saves, cancels the one `requestAnimationFrame` and suspends the audio context `AC`. No timers.
