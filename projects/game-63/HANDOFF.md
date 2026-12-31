READY

# They Are Moving Out Upstairs (game-63)

Save the coffee. Mind the piano.

**How it plays:** slide sideways (or rest a finger) to make the waiter run there, tap to use the one thing carried. Keys: left and right, Space, M (sound), Enter, Esc.

**In it:** 35 evenings, 7 households with a move of their own and one last visit, 32 falling things, 48 meetings, 12 things to carry, 10 habits, 8 guests, 8 kinds of dare, an ending, and new evenings without end.

## Run it and test it

- Open `projects/game-63/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-63/test/check.mjs`. It also plays every evening with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- One outside review of the code and of still pictures, on 31 December 2026: 18 findings, 15 of them right or partly right and dealt with. The big one: what a mattress, tray, butter or bell threw back never reached its window, so nothing counted as sent back up. It does now, and `test/check.mjs` watches it. Nobody has played it on a real phone or listened to its sound.
- Gemini played it, read the code and looked at it on the same day: 20 findings, none that ends a game. Put right: Escape in the Cupboard bought things, "Try again" on a replayed evening gave another one, a window that changes shape in the middle of an evening, a tap to go on that also used the parasol, a clipped hand, the waiter standing in front of a guest, books that jumped sideways, and smaller things. Left as they are: the first evening can be won almost standing still (it is meant to be easy), and things fall in front of the notes (so that nothing is hidden).
- One unbroken run by a bot with real touches (one finger, 0.2 seconds and more before the next tap, clock sped up 8 times): from an empty save through all 35 evenings and the ending, and one evening after it, at 390 x 844, reloaded 78 times at awkward moments. No page errors, nothing finished was lost.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game as the first touch, from three places in play and out of a resting hold, and so did a swipe down. Also from the four pages between evenings (360 x 640) and from three moments of the ending (390 x 844). Coming back, everything stood as it was.
- **One case does not leave:** a finger that is already sliding sideways and then goes up without lifting. The feed gives such a finger to the game for good (`t.side` in `feed/swipe.js`). The game itself does nothing with the upward stroke. Lift and swipe works.

## How long it is

Whole games by simulated players with the rules alone, on the phone layout, with 14 seconds counted between evenings. Three games each, all reached the ending:

| Player | Time to the ending | Most losses in a row | Longest wait for a won evening |
| --- | --- | --- | --- |
| Skilled | 47 to 53 minutes | 2 | 3.5 minutes |
| Average | 48 to 51 minutes | 2 | 3.2 minutes |
| Careless | 54 to 56 minutes | 2 | 3.2 minutes |

These bots only use the parasol. Real people may be faster or slower.

## What is still weak or broken

- Never tried on a real phone or by ear.
- Skill shows in single evenings more than in the time to the ending: losing makes the next try easier (`ease`).
- The giantess (evenings 21 to 25) is the hardest stretch.
- About 24 to 34 of the 48 meetings turn up on the way to the ending. The bowling ball and the vase need luck.
- A reload drops the evening in progress.

## What must not change

- The save key, `v: 1`, the ids of things, tools, habits and meetings, and the order of the evenings: saves refer to them.
- Only slides sideways, holds and taps. No up or down input, no scrolling. Long lists are pages.
- `cancel` (from `pointercancel`) lets go and does nothing else. In the first 250 ms a touch that goes 8 points up or down is dropped.
- Coming back, the game stands still (`frozen`) until the next touch.
- First-time hints are a drawn hand, never sentences. The first vase waits in the air until somebody slides.
- Dashed rings are for what can be caught, dark spiky marks for what hurts: the shape tells it, not the colour.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function. No libraries, images or network. It came through `games/bring.mjs` in a trial. Nothing of the trial is on `main`.

- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>page?48:0, back:()=>resume(), tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `page`, `told` and `resume`.
- What must stop: `requestAnimationFrame(frame)` and the sound (`AC`). `pause()` and `resume()` do both. There are no timers.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `K` holds the things, `PAIR` the meetings, `TOOL`, `HABIT`, `HOUSE`, `ROUND`. `start(o)` begins an evening, `step(S, aim)` moves it on, `use(S)` uses what is carried, `settle(B, S, i)` writes the result in the book, `mend(o)` repairs a loaded save. `S.ev` is the list of events, and it must be emptied.
2. **Drawing**: `PAL` (colours per house), `ART`, `GEAR`, `SIGN` (paths), `baked` (printed once and kept), people.
3. **The picture**: `layout` (also chooses how many slabs fit: 10 on a phone, up to 18), `back`, `scene`.
4. **Sound**: `wake`, `SND`, `music`.
5. **State, events (`heard`), pages, the ending (`theEnd`), touch, keys, the loop.**

## Saving

`moving-out-upstairs-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh.
