# One Ball of Wool

Knit a small world out of one ball of wool, and keep the moths off it.

**How it plays:** tap the ball and pull out a patch. Tap a glowing place and it is sewn on. The number shows what the patch is worth there, a star shows that something new will come of it. At night, tap whatever comes for the edges; hold a loose thread to pull it tight.

**In it:** 7 yarns, 36 patches from the ball and 25 more that are made by putting patches beside each other, 10 creatures who move in and help, 9 tools, 7 kinds of small trouble, 7 big nights with a visitor who can be outwitted, an ending, and then three more squares with rules of their own, or the same world for as long as you like.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- Made for a phone held upright. With a keyboard: space pulls, left and right choose a place, 1 to 3 choose a patch, enter sews.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and run alone in Node.
- Progress is saved in `localStorage`, in the middle of a night too.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The first tap anywhere pulls the first patch. No title, no menu, no instructions: when nobody does anything for two seconds, a drawn hand shows the move.
- Only taps, holds and moves sideways. A stroke up or down belongs to the feed, and undoes what its first touch began.
- Every number on a place is worked out by the same rules that pay it.
- What comes next out of the ball can be seen as bumps in the wool. The bag shows the real odds. No kind of patch that is needed stays away for more than ten.
- In the evening you see where the night will come from. A bigger world has more edge to guard; a small tight one is safer and poorer.
- Small effects for small things. The big ones are for something made for the first time and for a visitor who goes home happy.
- Lost patches leave their wool behind. Nobody is hurt, the first square can't be lost, every morning everything is mended, and staying away costs nothing.
- A visitor who wasn't outwitted comes back the next night, a little easier.
