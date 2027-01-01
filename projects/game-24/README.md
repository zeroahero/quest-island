# Peas at Large

Roll an army of peas to the garden door.

**How it plays:** slide sideways to steer. The peas roll and spit pips by themselves. A sign does exactly what it says to every pea that goes under it, and everything past its date shows how many peas or pips it takes.

**In it:** 7 aisles with a rule, a look and a tune each, 42 runs, 7 big ones, 7 helpers and the sprouts, 5 sauces, 6 trolley upgrades, 12 toppings, 42 lost peas to find, a camp with 12 things, a shopping list of 30, 6 runs with a twist, an ending, and an endless stocktake with offers.

**Worth knowing:** an empty trolley is there to climb into: everybody rides, and whatever stands in the way goes over. In the big fights it is there to ram with. Two signs with turning arrows keep swapping until the crowd is nearly there. The stars under the crowd's number are the ones it would get now. Somebody is lost in every run, usually on the side with the lesser sign. Every pea that gets home counts for the camp at the start of each aisle.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`. They never touch the screen, so they run in Node.
- Made for a phone held upright; it also works on a laptop with the mouse or the arrow keys.
- Progress is saved in `localStorage`.
- Quick check: `node test/check.mjs`

## What the design keeps to

- It opens on the game, with no words to read. The first sign cannot be missed and doubles the crowd and more.
- Nothing uses a stroke up or down, and nothing scrolls. A stroke up or down freezes the run just as it is.
- Labels act on each pea that goes through, so a big crowd does not fit through a small gap.
- Toppings come out of golden tins: 1 in 3, and the third in a row always. That is what the page says and what the rules do.
- After two lost tries at a run, its shelves get lighter, and the page says that somebody has tidied.
- Nobody is lost while they ride in a trolley.
- Before a stocktake shelf there are three offers. They belong to the shelf: looking again does not change them.
- No real money, daily streaks, loss for staying away, timers or faked near misses.
