READY

# The War of the Top Bunk (game-38)

Two bunk beds, one teddy, steps on the stairs.

**How it plays:** tap a feather, tap a card, tap where it goes. Tap your own bed to call everybody home before the door opens. Three things stolen wins the night. Keys: 1 to 4, arrows and Space, F (feather), B (bed), M (sound), Enter, Esc.

**In it:** 28 nights, 7 rooms with a rule each, 10 cousins, 18 other things, 28 patches, 8 leaders, 20 finds, an ending, and random hands after it.

## Run it and test it

- Open `projects/game-38/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-38/test/check.mjs`. It also plays a whole game to the ending with the rules alone.
- Then play it by hand: a fresh start at 390 x 844, 1280 x 800 and 1920 x 1080, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini read the code of the first finished version and looked at its pictures and a recording: 15 findings. All 7 about the code were real and are fixed. Of the 8 about the look, 5 were real, 3 partly right, and all led to a change. Gemini did not run the game, and has not seen it since the fixes.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up, reached the ending at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom), 844 x 390, 1280 x 800 and 1920 x 1080, played random nights after it, and was reloaded 16 to 23 times in each run. No page errors, nothing won was lost.
- On a computer window (1280 x 800 and 1920 x 1080) every room, the hand, the nights, the screen after a night and the ending were looked at in pictures and clicked through with a mouse. The room and every menu fill the window.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game as the first touch, from six places in the middle of a night, and out of a hold. Also from the screen after a night, the hand, the list of nights and the ending. Coming back, everything stood as it was.

## How long it is

Eighteen whole games, six by each kind of simulated player, with 18 seconds counted between nights. Every one reached the ending:

| Player | Time to the ending | Most losses in a row |
| --- | --- | --- |
| Skilled | 48 to 66 minutes | 3 |
| Average | 66 to 87 minutes | 8 |
| Careless | 49 to 172 minutes | 8 |

These bots choose their cards by simple rules and never change their hand to suit the other side. Real people may be faster or slower.

## What is still weak or broken

- Never tried on a real phone or by ear.
- It runs longer than the 40 to 60 minutes it was meant to take, except for skilled players.
- Night 28 is the hardest: the bots lose it two or three times.
- A reload drops the night in progress.

## What must not change

- The save key, `v: 1`, the ids of things and cousins, and the order of nights and finds: saves refer to them.
- Only taps. No up or down input, no scrolling. Long lists are pages, turned with buttons or a slide sideways.
- A tap acts on touch down. If the finger moves 8 points up or down within a quarter of a second, or the feed takes it (`pointercancel`), the state from before the tap is put back (`undo`).
- A night whose touch was taken away stands still (`still`) until the next touch.
- The other side pays the same prices, gets the same feathers and never has more patches than the player.
- What was stolen is kept by which thing it is (`has`), not only by how many (`got`).
- First-time hints are a drawn hand, never sentences.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `panel` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `setup(B, i)` describes a night, `start(o)` makes it, `step(S)` moves it on, `play(S, side, slot, row, column)` uses a card, `call` sends everybody to bed, `settle(B, S, i)` writes the result in the book, `mend(o)` repairs a loaded save. `S.ev` is the list of events, and it must be emptied. `think` is whoever sits in the other bed.
2. **Puppets**: `card` cuts a shape with holes, `puppet` draws a person, `THINGART` and `LOOTART` the things.
3. **Sound**: `wake`, `SND`, `music`.
4. **The picture**: `fitRoom` (where everything goes). A window wider than it is high sets `WIDE`: the room takes the whole width, `U` makes text, cards and buttons bigger, and the screens between nights come from `BROAD` instead of `CARD`. Then `bake` (the still background), the stairs, the field, the hand.
5. **State, events (`heard`), screens between nights (`CARD`), the drawn hand (`showHint`), touch, keys, the loop.**

## Saving

`top-bunk-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointermove, pointerup, pointercancel, keydown, blur, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
