# The Moon Has a Cough

A tiny doctor for landscapes that feel ill.

**How it plays:** slide sideways to listen, tap to knock, hold to feel the warmth. Wind carries sound, roots carry the knock, water carries warmth, so the place that complains is seldom the one that is ill. Tap something in the bag, then the place it is for.

**In it:** 35 patients in 7 valleys, each valley with its own twist, 16 illnesses, 17 things in the bag, 24 lost things that each belong to somebody, 21 animals that move in, 7 valley choirs, a clinic for small complaints, a pedlar with hats and company, 8 gifts, the moon, an ending, and new letters and a sky full of stars after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it fills a laptop window too. Keys: arrows to listen, Space to knock or give, Enter to feel or give, 1 to 9 for the bag, N for day and night, Esc for the map, M for sound, G for an animal that comes by. On the map and with gifts, arrows choose and Enter opens.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens on the first patient, with no instructions. A drawn hand shows a new move once, only when nothing happens.
- Every patient has exactly one explanation, and it can be found from the signs. The game checks this when it makes the patient.
- A wrong remedy does something funny and passing. If it only quiets a sign, the sign is seen coming back from where it starts.
- A new find with every cure until all 24 are home. The odds shown for the rare ones are the real ones, with a guarantee.
- No clock, no streaks, no loss for staying away, no real money.
