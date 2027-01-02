# The Glacier Is Running Late

A village by mistake, on its way to the sea.

**How it plays:** the glacier creaks along by itself, and so does the village on it. Tap a thing in the ice: the nearest loose button pops off and a crack runs through that thing and on. Aim it so that one crack frees three. Slide sideways to look along the glacier. What turns up most decides what the village builds.

**In it:** 60 things in the ice, 25 villagers, 30 houses, 9 landscapes, a few small choices, the sea at the end, and then another glacier with one thing kept.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse or the keyboard.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- Left alone, it gets to the sea by itself. Helped along, it gets there in about half the time, with more houses.
- Nothing bad happens while you are away, and nothing is given for staying away.
- No choice is urgent. One that nobody makes, the village makes.
- Growth shows in the village, not in a counter. There is no money and there are no prices.
- Everything is quilted ice in cool colours. What is alive is orange.
- When little moves, it draws less. When the page is hidden, it stops.
