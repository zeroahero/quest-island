# Moon crumbs

Topple crystal spires, carry the crumbs home and raise one little moon.

**How it plays:** tap as a ring meets a circle to topple crystal spires into each other (gold rings show what will fall with it), pick up the glowing crumbs, leave before the fog, steer and hop home past rivals, then feed the moon what it wishes for. One moonling comes along and helps.

**In it:** 10 places with their own scenery and weather, each with a keeper that has its own trick and wakes up kind, 6 ways the spires can stand, 30 moonlings of which one comes along, the moon's wishes, a souvenir from every keeper, 7 upgrades, 10 hammers, 5 mounts, 8 traits, badges, an ending and a new-moon restart.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse or the keyboard.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The first tap plays and the first success is easy.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, with a guarantee under every random find, and the real odds shown.
- There is always something in sight not reached yet.
- A run ends cleanly. The next one never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
