READY

# Anything That Floats (game-45)

Sail away on the furniture. How it plays and what is in it: README.md.

## Run it and test it

- Open `projects/game-45/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-45/test/check.mjs` (about 12 seconds). It rides every stretch with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini reviewed it once (31 December 2026): play, looks and code, 17 findings, none of them serious. All were fixed except a wish for even clearer build squares on a phone. Gemini has not seen the fixed version, and its player only got into the second stretch.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up and 0.23 to 0.4 seconds between lifting and the next tap, reached the ending at 390 x 844 and 360 x 640 (50 points taken at the top, 140 at the bottom) and at 1280 x 800, went on to another house after it, and was reloaded several times in each run. No page errors, nothing won was lost.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game from building, the shelf, the map, five moments of a ride, the middle of a hold, the card at the end and the sea. Coming back, everything was as it was left. Sideways slides stayed.
- Every thing in the game, alone on the raft in three places and two heights, could be taken off again with a tap at four screen sizes.

## How long it is

Nine whole games, three by each kind of simulated player, every one reached the ending. 35 to 50 seconds are counted for building between rides:

| Player | Time to the ending | Rides |
| --- | --- | --- |
| Skilled | 19 to 29 minutes | 10 to 16 |
| Average | 26 to 30 minutes | 14 to 17 |
| Careless | 25 to 35 minutes | 15 to 22 |

The longest wait for a reward other than buttons was 164 seconds. Real people build more slowly and may take longer.

## What is still weak or broken

- Never tried on a real phone or by ear.
- A reload drops the ride in progress, with the buttons picked up on it. The raft itself is kept.
- A computer player can need up to nine tries at one stretch (The Cold Bend and Upper Dampton are the likeliest).

## What must not change

- The save key, `v: 1`, the ids of things and people, and the order of stretches, pairs, dares and forms: saves refer to them.
- No up or down input, no scrolling. The shelf and the panels are pages, turned with buttons or a slide sideways.
- A tap that ends more than 16 points higher or lower than it began does nothing: it was a swipe.
- A finger that moves 8 points up or down in its first quarter of a second is a swipe and is let go. `pointercancel` ends any touch.
- A raft whose touch was taken away stands still (`still`) until the next touch.
- The home rope never lets a raft sink out of a finger's reach while building (`step`, calm mode).
- The kindness after a wreck: the river itself (`easy`, `ez` in `river`) and the raft (`S.calm`: steadier, stronger ropes, more time under water).
- The first-time hints are a drawn hand, never sentences.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `setup(B, 'ride')` makes a ride, `step(S)` moves it on, `lean` shifts the family, `mend(o)` repairs a loaded save. `S.ev` is the list of events, and it must be emptied. `B` is what is saved, `S` the raft on its river.
2. **Drawing**: brush strokes, things and people, then the countries and what is in the way.
3. **Sound**: `wake`, `SND`, `music`.
4. **The picture**: `measure`, the camera, the river and the raft.
5. **Building, the ride, the card, the map and the book, the sea, touch, keys, the loop.**

## Saving

`anything-that-floats-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh, and the game also works with storage blocked.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, blur, resize, pagehide and pageshow on `window`, visibilitychange on `document`, change on the reduced-motion query.
