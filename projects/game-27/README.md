# After You, Duck

Ducks race south for the winter, tucked in behind each other's wings.

**How it plays:** slide a thumb sideways to steer. Behind another bird's wingtip the air is soft: rest there, and three feathers fill. Hold to beat hard, and you are flung past: best in the moment the third one fills. Let go to glide.

**In it:** a journey of 24 flights over 6 lands of an old hand-tinted map, each with its own air; 12 ducks to fly with, each good at one thing; 6 rival leaders with a habit each; 10 things for the bag, 4 things to eat, 20 postcards, 24 dares, 144 feathers; 12 lost ducklings to lead home, who then swim behind you in a line; 24 hats to win, earn, find or buy; an ending; and then the way home in spring, with the winds turned round.

**On the way**, different every time: washing lines with two ways through, rows of dandelions that make a wish, a fast post swan with room behind it, trains (at sea a whale) with warm smoke, a gull with a stolen sandwich.

**Outings:** five bells against each rival leader, for their hat; and six special days, from Washing Day to Rush Hour.

Everyone else in the sky is flown by the computer.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- Made for a phone held upright. On a laptop use the mouse, or the left and right keys and space.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and run alone in Node.
- Progress is saved in `localStorage`, in the middle of a flight too.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The first touch flies. There are no instructions: when nobody touches it, a drawn hand shows the move.
- Every bird obeys the same air and the same breath. No rival has a bigger engine than you and none is pulled along. Players made for testing show that resting and timing beat holding all the time, by far.
- Breath is seen on the birds (red cheeks, puffing, wing beats), and the line at the top shows how far one breath will carry you.
- Whoever flies in front works for the others. Lead for a while and your friends lead for you later.
- A bird that falls behind can always come back: somebody's aunt comes by with a very wide soft place.
- Small effects for small things. The big one is for arriving first.
- Parcels have open odds, and a postcard comes at the latest in the third.
- Nothing goes up or down, nothing scrolls. A stroke up or down is never the game's. If a finger is taken away the sky stands still until the next touch.
- Missing the dry places costs nothing: fly it again, or fly on.
