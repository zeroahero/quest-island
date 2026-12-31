READY

Finished, tested to its ending, reviewed from outside, and the real findings mended.

# Wet Paint, Good Morning (game-28)

## Run it and test it

- Open `projects/game-28/game/index.html`. Nothing to install.
- Quick check: `node projects/game-28/test/check.mjs` (also mixes every colour that is asked for, in the nights and three years of seasons).
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload with paint in the bowl, the sound button.

## Who has looked at it

The builder with bots and pictures, and Gemini (code and pictures, commit bd1791d; it did not play). No person and no real phone yet, and nobody has heard the sound.

- Gemini's 14 findings: all six about the code were real and are mended (a season's sky could ask for a pot that wasn't there, three more kinds of damaged save, numbers rounded up, no finds from the second year of seasons on, keys dead after the sound button, a job in several parts blamed on its last part). Of eight about the look, five were real and are mended (marks against the customer, customers over the edge, squashed pots, a hard edge in the lamplight, a crowded ending), one was mended before (the dashed line through the tiger, on an old picture) and two were partly right: the pair's scale was moved off the stick and the row of spots is tighter, but on a 360 x 640 screen with big edges the button that empties the bowl still touches the bowl's rim.
- Full computer windows at 1920 x 1000, 1366 x 640, 1280 x 800 and 1024 x 768: the picture and the table fill the window, and nothing that matters is cut off.

- Rules in Node: somebody who mixes well scores 95 on average, an average player about 90, a careless one about 84. Counting only the moves, the eight nights take 19 to 22 minutes; with looking, comparing and doubting, 35 to 50 is a guess.
- Somebody who sees no colour, with only the marks and the two needles: 98 on average, 155 of 156 drops.
- Browser bots with real touches played from a new save to the ending at 390 x 844, at 1280 x 800, and at 360 x 640 with edges of 50 and 140 pixels, clock sped up, with strokes up, touches taken away in the middle of a pour, and reloads. No page errors, nothing lost.
- In a throwaway copy of the feed its own tests passed (phone, small, fold, life, wanders), and a flick up left at once from eleven moments: mixing, from a pot, while pouring, two menus, while painting, a result, the evening, the night's card, the ending and the last card.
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

## Last check in a computer window

Clicked through with a mouse at 1280x800 and 1920x1080: start, first job, stirring, every tab of the book, the wall, a finished picture, the evening card, the ending, the card after it and spring. The game fills the window and every button is inside it. Two things were fixed: the pictures button stayed hidden after an evening card, and the ending had a hard line across the slab in a tall window.

After the first fix a bot played from a new save at 1280x800 to the ending and on through the second year without a fault, and phones at 360x640 and 390x844 played on without a fault. The second fix only changes how the ending is drawn in a wide window; the ending was replayed at both sizes after it.
