# The Sea Wants Its Floor Back

Fetch what the sea left. Then run.

**How it plays:** slide sideways to run out or home, tap a thing to fetch it, tap yourself to put something down. The further out, the better the finds, and the heavier the way home.

**In it:** 7 stretches of sea bed, 64 finds, 6 great heavy ones, 8 kinds of tide, 9 sets, 9 hats, 9 folk (all played by the computer), a beach house made of what you keep, an ending, and tides that differ every time after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse or the keyboard.
- Quick checks: `node test/check.mjs`
