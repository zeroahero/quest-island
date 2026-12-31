READY

# Mind Your Own Floor (game-67)

Two mosaic floors at war. Send geese.

Finished by its builder and played to the ending by a bot. Two outside reviews are dealt with.

**How it plays:** tap floor that isn't yours to send everybody there, tap your own floor to build. Keys: arrows and Space, 1 to 9, T (tool), P (pause), M (sound), Enter, Esc.

**In it:** 22 nights, 8 houses with a rule each, 9 animals, 4 other buildings, 6 tools, 19 golden improvements, 8 neighbours, an ending, and random floors after it.

## Run it and test it

- Open `projects/game-67/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-67/test/check.mjs`. It also plays a whole game to the ending with the rules alone.
- Then play it by hand: a fresh start at 390 x 844, 1280 x 800 and 1920 x 1080, a reload in the middle, and the sound button.

## Who has looked at it

- One outside review read the code and looked at pictures: 18 findings, 12 real, 4 partly, 2 wrong. Fixed: rams that could not fight, houses with the strength of their animal, the computer seeing hidden buildings in the dark, palace gates that stayed shut, a reward lost when a touch was taken away as a night ended, a keyboard cursor off the board, cement that did not hold, look-alike houses, dark purples.
- A second one played it for about 25 minutes, looked at it and read the code: 25 findings, one wrong, six fixed before. Fixed since: one's own sandal on one's own home won the night, no pause, a kind with nobody in it could be picked, the neighbour's card hid their home, life bars under the animals, golden cement that never ran out, a picture that shrank when the window did. Left alone: the sound button in the corner of a wide window. Nobody has checked these last fixes but the builder.
- That player got to night 2. Everything after it has only been played by programs.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up and pauses between taps, reached the ending at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom), 844 x 390, 1280 x 800 and 1920 x 1080, and was reloaded 18 to 40 times in each run. No page errors, nothing won was lost.
- Real touches in a copy of the feed: a swipe up left the game as the first touch, from six places in the middle of a night and out of a hold (390 x 844 and 360 x 640), and from the screen after a night, the box, the street and the ending (390 x 844). Coming back, everything stood as it was.
- The feed's own tests for a computer window and a phone (`every.mjs`) passed in that copy.

## How long it is

Twelve whole games, four by each kind of simulated player, with 16 seconds counted between nights. Every one reached the ending:

| Player | Time to the ending | Most losses in a row |
| --- | --- | --- |
| Skilled | 42 to 59 minutes | 4 |
| Average | 50 to 56 minutes | 5 |
| Careless | 68 to 81 minutes | 4 |

One kind of animal alone is not enough: the same good player won 70 in 100 nights with a mixed box, and 19 to 48 in 100 with one kind only. These bots think with the same function as the neighbour. Real people may be faster or slower.

## What is still weak

- Never tried on a real phone or by ear.
- In a big fight many animals stand close together. From six on a patch there is a number for each side.
- The Twins begin with four patches against three. The player has the nearer fountain, and each of their homes is weaker.
- The palace (night 22) and some nights with weeds or gates nearly always last until sunrise.
- A reload drops the night in progress, and so does looking at another night from the pause.

## What must not change

- The save key, `v: 1`, the ids of things, and the order of nights: saves refer to them.
- Only taps. No up or down input, no scrolling. Pages turn with buttons or a slide sideways.
- A tap acts on touch down. If the finger moves 18 points up or down within a quarter of a second, or the feed takes it (`pointercancel`), the state from before the tap is put back (`back`), the book `B` included. After 1.2 seconds of holding, the night only stands still, so nothing that happened meanwhile is undone.
- A night whose touch was taken away stands still (`still`) until the next touch.
- The neighbour pays the same prices, gets the same income, and in the dark sees no more than the player would.
- First-time hints are a drawn hand, never sentences.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `panel` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/30 s. `setup(B, i)` describes a night, `start(o)` makes it, `step(S)` moves it on. `order`, `build` and `useTool` are all that anybody can do. `settle(B, S, i)` writes the result in the book, `mend(o)` repairs a loaded save. `S.ev` is the list of events, and it must be emptied. `think` is whoever plays the neighbour.
2. **Pictures**: `lay` turns any drawing into little stones. `DRAW` the animals, `RAISE` the buildings, `SIGN` tools and signs, `FACE` the neighbours.
3. **Sound**: `wake`, `SND`, `music`.
4. **The picture**: `size` (where everything goes; `WIDE` turns the board), `bake` (what lies round it), `stones` (redraws only the stones that turned), `board`, `plate`, `drawTray`.
5. **Screens between nights** (`CARD`) and the big picture (`supper`).
6. **State, events (`heard`), touch, the drawn hand (`hint`), the loop.**

## Saving

`own-floor-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointermove, pointerup, pointercancel, keydown, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
