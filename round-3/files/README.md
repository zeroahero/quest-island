# The Empty Plinth

Park statues brawl for the best spot.

**How it plays:** tap to strike, and your statue rushes in by itself. The last hit of a chain pops a foe up: flick sideways to smash it through the wall. Hold to guard, drag sideways to run. One button is your statue's special, another makes it a giant.

**In it:** 10 statues to play, 7 park places that break, 15 kinds of foe, 6 bosses, 28 bouts in a night, 24 carvings to pick from, 16 finds to wear, 30 tricks, an ending at dawn, harder nights after it and an endless lawn.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- It opens in the fight. There is no menu or page of instructions in front.
- Nothing is done with an up or down swipe, and nothing scrolls, so those swipes belong to whatever the game sits in.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop. Keys: left and right to run, Space strike, K dash or smash, L guard, I special, U giant, Esc pause.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The first tap plays and the first success is easy.
- Effects are sized to the success: small for small, huge only for rare.
- Every blow that comes is shown first. Gold can be guarded, red has to be left.
- Losing costs nothing, and each loss in a row makes the next try easier. The game says by how much.
- Rewards vary, with a guarantee under every random find, and the real odds shown.
- A bout ends cleanly. The next one never starts by itself.
- The other fighters are played by the computer, and the game says so.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
