READY

# One Branch Too Many (game-53)

Gardener to one enormous tree.

**How it plays:** tap, hold, or slide sideways. Hold on a branch to saw, let go in the gold. The bud below the cut grows (a dotted shoot shows where), light falls through the gaps, weight bends what is left. Everybody in the village wants something else.

## Run it and test it

- Open `projects/game-53/game/index.html` in a browser. Nothing to install, nothing from the internet.
- Quick check: `node projects/game-53/test/check.mjs` (under half a minute). It also plays the whole game with the rules alone.

## Who has looked at it

- Gemini read the code and looked at pictures and recordings of an earlier version (commit ece16d4) through AI Studio, and made 17 remarks. The builder checked each one: 12 were right and are fixed, 4 were partly right, and one was kept on purpose (below). Gemini has not seen the version with the fixes.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up and 0.3 seconds or more between lifting and tapping, went from nothing past the ending and into the seedling at 390 x 844, 360 x 640 (50 taken at the top, 140 at the bottom) and 1280 x 800, with 9 to 11 reloads each. No page errors, nothing lost. In one to four mornings of a game it used up the simple ways it knows and went on without pleasing everybody. In some games at 360 x 640 it once could not get hold of a branch buried under others, and the move was made for it.
- Tried one by one after the remarks: a bare winter tree survives a reload and can still be put back or left with the bell; a reload during the end of a morning, on the result card and on the seed card; birch arrives with pine; keys alone pick a height, bend, saw, plane and use the workshop.
- Last check before the feed, 1280 x 800 and 1920 x 1080: every screen looked at in pictures (mornings at each height, result, map, workshop, planing, seed card, ending), a whole game by the bot, and a real mouse for the twig, sawing, cards, workshop, planing, map and sound. Windows larger than 1280 x 800 now show everything larger (`Z`), the map reaches across the window and the top of the tree is no longer cut off.
- Real touches at 390 x 844: a swipe up from a twig gives it back; a saw or a bend that is taken away never counts as letting go, not even in the gold.
- Real touches in a copy of the feed, at 390 x 844: a swipe up left the game from a morning, a long hold (quick stroke), the feast at the end of a morning, the result card, the map, the workshop, the planing, the ending and the seed card. At 360 x 640 (before the last fixes): from a morning, the ending and the seed card. Coming back, everything stood as it was.

## How long it is

Whole games by simulated players in the rules alone, 14 seconds counted between mornings. These bots see every wish and every cut at a glance, so real people will take longer. The ending comes after 31 of the 34 mornings.

| Player | Time to the ending | Mornings where everybody was happy |
| --- | --- | --- |
| Skilled | about 26 minutes | nearly all, with the fewest cuts |
| Average | about 29 to 44 minutes | about nine in ten |
| Careless | about 54 minutes | about seven in ten |

Cutting nothing pleases everybody in no morning. Taking everything off fails in about seven of ten.

## What is still weak or broken

- Never tried on a real phone or by ear. Speed was only measured on a computer without a graphics card.
- Finding a fresh morning takes up to about two and a half seconds of work on a fast computer. It is spread out while cards and the map are up; a very quick tap on the map may wait for it.
- Par is the fewest cuts the search found, not proven to be the fewest there are.
- Long branches can still reach a little past the side of a wide window, and thick leaves can hide part of a house. People are drawn in front of them.
- A saw that is taken away leaves its notch in the bark. That is on purpose: the work is kept, the branch never falls by itself, and it can't cross into the gold.
- A reload while the cards after a morning are up skips the cards. What they announce is kept.

## What must not change

- The save key, `v: 1`, and the order of `PLACE`, `WOOD`, `GUEST`, `MAKE`: saves refer to them.
- In a branch `p` always comes before its child in the list: `lay` relies on it.
- Sizes in the rules are parts of the field, 1 wide and 1 high. That is what lets the same tree fill a phone and a wide window. Don't put pixels in the rules. `W` and `H` are the window divided by `Z`; pointer places are divided by `Z` too.
- No up or down input. In the first quarter of a second a move up or down takes the touch back (`takeBack`); after that the hold stays, and `pointercancel` only drops it.
- Every cut can be put back (`HIST`, saved with the morning as `h`; the first state is never thrown away). The bell lets anybody finish without pleasing everybody.
- `B.end` is set when the last morning is paid, `B.saw` when the ending was watched. A reload in between shows the ending again.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function. No libraries, images or network.

- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` is `save`, `setMute`, `B` and `told`.
- Save key `one-branch-1`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. `B.cur` is the morning in progress. Damaged saves are repaired by `mend`.
- `pause()` saves, stops the loop and the sound; `resume()` starts them. Both can be called twice.
- Listeners outside its own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, blur, resize, pagehide on `window`; visibilitychange on `document`; change on the reduced-motion query.

## Layout of the script

1. **Rules** (`/* SIM` to `/* END SIM */`): `lay` (weight and place), `tufts` and `lit` (light), `stand` (wishes), `cut`, `solveG`, `morningG`, `close`, `mend`. 2. **Words.** 3. **Drawing** in veneers (`ven`, `inlay`, `stick`), houses, people, guests, things. 4. **Sound.** 5. **The picture** (`drawDay`, `drawMap`, `drawEnd`). 6. **State, cards, workshop, the hand (`teach`), touch, keys, the loop.**
