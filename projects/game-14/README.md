# The Odd Sock Cup

Volleyball with a sock, over the washing line.

**How it plays:** drag to run, tap in time. The same tap digs a low sock, sets it, or leaps and slams a high one. Flick sideways as you tap to aim: right is deep, left is short. Tap and hold goes over the block.

**In it:** 14 creatures to play as (and a cat at the very end), each with a body and a special of its own; 7 gardens with a twist each; 21 matches; 4 training games; 4 plans; 12 pegs; 22 socks; 36 patches; an ending, a harder second year and friendly matches.

Everyone else on the grass is played by the computer: your partner and your rivals.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- Made for a phone held upright. On a laptop use the mouse, or the left and right keys, space to tap (hold it to go over the block) and E for the special.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and run alone in Node.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The first tap plays. In the first match the sock waits in the air for the first few taps, and a drawn hand shows each move. No written instructions.
- Nothing goes up or down: no upward flick, no list to scroll. Long panels are pages that turn sideways. A stroke up or down belongs to the feed, and what its first touch did is taken back.
- The mark on the grass is worked out with the same step the sock flies with, so it is never wrong.
- Rivals always lean and look the way they will hit.
- Small effects for small things. The big star is for a perfect spike, and biggest for specials and long rallies.
- The basket never gives the same sock twice, shows its real odds, and has a rare one within seven goes.
- A match ends cleanly and the next never starts by itself. Leaving or losing costs nothing.
