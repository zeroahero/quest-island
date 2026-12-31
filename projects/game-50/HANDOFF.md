NOT READY

# The Picnic Will Go Ahead (game-50)

One blanket, one trifle, all the weather.

**How it plays:** slide sideways to pull the blanket, tap a guest to ask for help, tap elsewhere to send the blanket there. Keys: left and right, 1 to 4, Space, M (sound), Enter, Esc.

**In it:** 32 picnics, 8 places, 22 weathers, 40 meetings, 8 guests, 24 things, 7 kinds of dare, an ending, and weather without end.

## Run it and test it

- Open `projects/game-50/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-50/test/check.mjs`. It also plays all 32 picnics with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Only the builder's bots and pictures so far. Gemini has not seen it yet. Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up, reached the ending from a fresh start at 390 x 844 (once plain, once with 50 points taken at the top and 140 at the bottom). At 360 x 640 it began at picnic 15 and at 1280 x 800 at picnic 25, and reached the ending too. It was reloaded 17 to 31 times in each run. No page errors, nothing won was lost.
- Real touches in a copy of the feed: a swipe up left the game as the first touch, from six places in the middle of a picnic, and out of a hold, at 390 x 844 and 360 x 640. Also from the page after a picnic and the basket (390 x 844), and the list, the book and the ending (360 x 640). Coming back, everything stood as it was.
- Window sizes: 390 x 844, 360 x 640, 760 x 900, 800 x 600, 1024 x 768, 1280 x 500, 1280 x 720, 1280 x 800, 1366 x 640, 1440 x 900, 1920 x 1080, 2560 x 1080 and 3440 x 1440. A script checked that buttons, portraits and the blanket stay inside the window in every place; pictures of most were looked at. The one overlap left: in the lava lake of the volcano, where nobody can sit for long, the front of the blanket is behind the portraits.

## How long it is

Whole games by simulated players, with 16 seconds counted between picnics. Every one that finished inside the test's time limit reached the ending:

| Player | Games | Time to the ending | Most losses in a row |
| --- | --- | --- | --- |
| Skilled | 6 | 41 to 52 minutes | 4 |
| Average | 6 | 47 to 57 minutes | 7 |
| Careless | 4 (2 more ran out of test time) | 55 to 71 minutes | not measured on the last version |

These bots read the signs through the same function that turns the dog's head. Somebody who never moves does not get past the first places. Real people may be faster or slower.

## What is still weak or broken

- Never tried on a real phone or by ear.
- Picnics 24, 25, 27 and 28 are the hardest: average bots win a fifth to a half of their tries.
- About 30 to 36 of the 40 meetings turn up on the way to the ending. The rest need luck or a plan.
- A reload drops the picnic in progress.

## What must not change

- The save key, `v: 1`, the ids of weathers, things, guests and meetings, and the order of the picnics: saves refer to them.
- Only slides sideways and taps. No up or down input, no scrolling. Long lists are pages, turned with buttons or a slide sideways.
- A tap on a portrait acts on touch down. If the finger moves 8 points up or down within a quarter of a second, or the feed takes it (`pointercancel`), the state from before is put back (`undo`).
- A picnic whose touch was taken away stands still (`still`) until the next touch.
- First-time hints are a drawn hand, never sentences.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `panel` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `setup(B, i)` describes a picnic, `start(o)` makes it, `step(S)` moves it on, `act(S, i)` asks guest i, `settle(B, S, i)` writes the result in the book, `mend(o)` repairs a loaded save. `S.ev` is the list of events, and it must be emptied. `flow` moves water, lava, ice and fire; `W0` holds the weathers; `go` the creatures and things; `dread` says how bad a place would be.
2. **Drawing blocks**: `person`, `dog`, `trifle`, `ART`, `GLYPH` (seals), `THING` (basket).
3. **Sound**: `wake`, `SND`, `music`.
4. **The picture**: `layout`, `bake` (paper, clouds, far country), ground, liquids, blanket, people, sky and signs, seals, portraits.
5. **State, events (`heard`), pages between picnics (`CARD`), the drawn hand, touch, keys, the loop.**

## Saving

`picnic-ahead-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointermove, pointerup, pointercancel, keydown, keyup, blur, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
