# Flop Works

Brave rag dolls test your silly inventions.

**How it plays:** tap inventions to set them off. Hold a floppy volunteer and they go up; slide sideways to carry or swing them, and let go. Hold an empty spot to make somebody in the air tuck and spin. Three judges mark the spin, the height and the mess.

**In it:** 8 rooms with their own rules, 32 inventions, 70 test orders, 37 pages in the flop book, 11 volunteers, 17 hats, 6 kinds of visitor, a Grand Demonstration in 5 acts, and jobs without end after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop with a mouse and keys (1 to 8, Space, B, R, O, C, U, M).
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The bodies are real floppy bodies. No fall is a recording, so no two are the same.
- Slapstick only. Nobody is hurt: seams come loose, stuffing puffs, a pat mends it, and they ask for another go.
- Nothing needs a stroke up or down, and no list scrolls: a swipe up always belongs to whatever shows the game. Lists have pages, turned sideways.
- It opens on the room alone, with a drawn hand and no words. The first tap launches somebody. Orders say what must happen, never how.
- Doing the same trick again pays less; something new always pays in full.
- Random parcels have a guarantee, and the real odds are shown.
- No real money, no daily streaks, no loss for staying away, no faked near misses. Judges nap when nobody is playing.
