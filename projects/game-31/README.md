# Looking for Winter

A hot road, a cold van, and winter is missing.

**How it plays:** an ice cream van drives by itself. Hold on a thing to crank, pump or scoop it. Tap somebody, then a place, to send them there. At a fork, slide sideways to pick a road. When the cold is gone, you are towed back, with everything you found.

**In it:** 6 stretches of country, 47 stops with choices that come back later, 9 people, 18 fittings that show on the van, 14 flavors, 5 big ones and a last hill, 18 dares, an ending, and the way home.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse. Nothing uses an up or down stroke.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
