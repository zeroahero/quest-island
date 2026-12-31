# Smells by Appointment

Catch smells in jars. Sell people their memories.

**How it plays:** hold to open the jar and let a ribbon of smell curl in; let go before the muck arrives. Then give people on the quay the smell they long for, and slide sideways to set the price. Watch the eyebrow.

**In it:** 7 quarters of a canal town and one that only shows at low water, 46 smells (14 are blends of two), 24 regulars with three wishes each, 4 rival merchants, 8 festivals, a boat with 11 rooms, an ending, and a sea of changing ports after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright, with one thumb: taps, holds and slides sideways only. It also works on a laptop with a mouse or the keyboard (arrows, space, 1 to 0, M, B).
- Everybody in the town is a computer character.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The first touch plays and the first success is easy.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, with a guarantee under every random find.
- There is always something in sight not reached yet.
- A day ends cleanly. The next one never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
