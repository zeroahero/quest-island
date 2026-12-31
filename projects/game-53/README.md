# One Branch Too Many

Gardener to one enormous tree

**How it plays:** tap a dead twig, hold on a branch to saw and let go in the gold, slide a young shoot sideways to bend it. What is cut makes the bud below it grow, light falls through the gaps, and weight bends what is left. Everybody wants something else: sun, shade, a level soup, or a branch out of the bedroom.

**In it:** 7 heights of one tree with rules of their own, 34 mornings, 26 villagers, 9 sorts of wood to graft, 12 guests and pests, storms and feasts, 16 things to make from what came down, an ending, and a seedling after it that goes on for ever.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- It fills whatever window it gets: a phone held upright, or a laptop with a mouse or keys (left and right choose a branch, up and down a place on it, Space saws, A and D bend, Z puts it back, G picks a wood to graft, B rings the bell, W opens the workshop, M for sound).
- Progress is saved in `localStorage`, also in the middle of a morning.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens on the tree, with no instructions. A drawn hand shows each move once.
- Nothing uses up or down, so a swipe can always leave. What a swipe began is taken back.
- Nobody can fail. Every cut can be put back, and what breaks grows again.
- No real money, no streaks, no faked near misses.
