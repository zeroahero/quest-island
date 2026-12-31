# Wet Paint, Good Morning

Every night a small firm of decorators paints the world again before anybody wakes. You are the new one who mixes.

**How it plays:** tap a pot for a drop, hold it to pour, slide sideways to stir. When the colour looks right, tap the thing in the picture: it is painted with exactly what you mixed, and stays that way.

**In it:** 7 nights and a last morning, 57 things to paint; 14 pots that behave differently; 9 twists (a loud neighbour, lamplight, paint that dries darker, a pot nearly empty, a colour from memory, three in a row, twins that must differ just enough, glitter, a rival firm); 8 brushes; 24 finds in old tins; a free wall; four seasons after the ending.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- Made for a phone held upright. On a laptop use the mouse, or number keys for pots, left and right to stir, space to paint, R to empty the bowl, M for sound.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and run alone in Node.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- Colours mix as paint does (what each pot swallows and scatters, in twelve slices of the rainbow), so blue and yellow give green and everything together gives mud. The bowl is coloured the same way, spot by spot.
- The number is true: 100 minus 250 times the distance in OKLab. Nothing is rounded up and there are no almosts.
- Nothing can be failed. A wrong colour gets a reaction to exactly what is wrong with it, and stays in the picture.
- It can be played without telling colours apart: every pot has a mark, tapping the customer shows which marks went into the colour, and two needles show light to dark and cold to warm beside the wanted place.
- Nothing goes up or down, and nothing scrolls.
- The odds of a find are written where the finds are kept: 30 in 100 for each job, never four without, never the same twice.
