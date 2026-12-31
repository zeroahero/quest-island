READY

# Breathe Out Slowly (game-54)

Blow glass that keeps what you breathe.

**How it plays:** hold to breathe out, slide sideways to turn, tap for the fire, press the mallet to knock the glass off. Tools are round buttons at the lower left. Keys: Space, left and right, Enter, 1 to 6, or T and Y for the first two (tools), K (mallet), Esc, M for sound.

**In it:** 41 orders, 14 customers, 8 benches, 12 sands, a shelf, free blowing, an ending, strange orders after it.

## Run it and test it

- Open `projects/game-54/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-54/test/check.mjs`. It also blows every order with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, 31 December 2026, one round: the code, and pictures with a sped-up recording. It did not play the game, and it has not seen the fixes. Of 17 findings, 12 were real and 5 partly right. All 17 led to a change; one was only eased (see weak points). The faults in the rules now have a line in `test/check.mjs`.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up, reached the ending at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom) and 1280 x 800, went on after it, and was reloaded 7 to 16 times in each run. No page errors, nothing served was lost.
- Computer windows looked at from 760 x 600 to 2560 x 1080: filled, and nothing important cut off. At 1280 x 800 and 1920 x 1080 a real mouse also went through the first glass, every card, a second order and free blowing, and the pointer bot reached the ending. There the order is said above the person's head.
- Real touches in a copy of the feed, at 390 x 844 (the opening, the blowing and the long hold also at 360 x 640): a swipe up left the game from the opening, seven moments of blowing, the middle of a long hold, free blowing with the tools out, the waiting, sand and shelf cards, and the ending. While away, the glass stood still.
- Damaged saves and blocked storage start a fresh game without errors.

## How long it is

One whole game by each kind of simulated player. Four to six seconds are counted between orders:

| Player | Time to the ending | Lights, of 123 |
| --- | --- | --- |
| Skilled | 18 to 28 minutes | 120 |
| Average | 25 minutes | 87 |
| Careless | 31 to 36 minutes | 72 |

These bots know the measurements of the shadow. Real people will probably take longer.

## What is still weak or broken

- Never tried on a real phone or by ear. Drawing took about 23 ms a frame without a graphics card.
- Painting the workshop takes 0.3 to 0.8 seconds when the game opens and whenever the window changes size.
- On a phone the person waiting stands partly in front of the fire.
- A reload drops the glass on the pipe. Everything served is kept.
- Glass that was kept white hot for a long time runs very long. Turning fast while it is hot brings it back.

## What must not change

- The save key, `v: 1`, the numbers of the orders (`n`) and the ids of the sands: saves refer to them. The shelf keeps outlines of 31 points (`N`).
- No up or down input, no scrolling. The shelf is pages, turned with buttons or a slide sideways.
- A finger that moves 8 points up or down in its first quarter of a second is a swipe and is let go. Later a hold stays, however the thumb drifts, and `pointercancel` ends it.
- A glass whose touch was taken away stands still (`still`) until the next touch. If that touch had only just begun the order, it waits at its beginning again, and a touch taken back within 0.4 seconds of waking a still glass leaves no trace (`P.snap`).
- The numbers in `TUNE` and `softAt` shape the shadows as well as the glass: after a change, look at all 41.
- The first-time hints are a drawn hand, never sentences.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `panel` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `startBlow(order, sand)` makes a glass, `step(G)` moves it on, `spinBy`, `fire`, `useTool`, `knock` act on it, `judge(G)` says how near it is, `serve(B,G)` hands it over, `mend(o)` repairs a loaded save. `bake(order)` makes the shadow. `G.ev` is the list of events, and it must be emptied.
2. **Paint**: `oil` turns a plain drawing into strokes; the people.
3. **The picture**: layout (`Z`), the workshop, `drawGlass`, what lives in a glass (`FX`).
4. **Sound**: `wake`, `SND`, `hum`.
5. **State, tools, cards (`CARD`), the ending (`fin`), the hand (`teach`), touch, keys, the loop.**

## Saving

`breathe-out-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh, and the game also works with storage blocked.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, blur, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
