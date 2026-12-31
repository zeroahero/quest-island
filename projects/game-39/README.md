# The Lawn Must Not Know

Build a grand hotel under a perfect lawn.

**How it plays:** hold the earth beside a room to dig, let go when feet pass overhead, tap to hide the earth in the roses. Choose what each room becomes; guests come for it.

**In it:** 30 rooms, 24 guests, 22 good neighbors, 14 lost things, 7 floors of earth, 12 things the owner tries, 8 tools, an ending, and the lawn next door.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse or the keyboard.
- Progress is saved in `localStorage`, in the middle of an evening too.
- Quick checks: `node test/check.mjs`
