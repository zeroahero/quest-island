READY

# Horses on the Wall (game-42)

Drum the horses off the cave wall.

**How it plays:** tap the beat of the hooves, hold and let go to leap or to swim, slide sideways to turn round at the end of a wall. Two thumbs may drum in turn. Keys: Space, Enter, Down or any letter but M (hold for a leap), left and right to turn, Esc, M for sound.

**In it:** 7 caves, 34 rides, 14 horses and foals without end, 6 other animals, a lion, 24 things to find (8 earths, 8 marks, 8 charms), 102 hands to win, an ending, and long nights after it.

## Run it and test it

- Open `projects/game-42/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-42/test/check.mjs`. It drums every ride with the rules alone, takes a touch and a slide away, makes a foal, lets a horse stay shy and loads damaged saves.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini read the code and looked at pictures and a sped-up recording. It did not play the game. It reported 18 things: 9 about the code, which held up (one in part), and 9 about the pictures (2 real, 5 in part, 2 wrong). What was real is fixed. It has not seen the fixes.
- In a computer window (1280 x 800, 1366 x 768 and 1920 x 1080) every screen and the ending were looked at, also with a box over the bottom. A real mouse woke the horse, drummed, and pressed its way through every screen. On a big window everything is drawn larger (`K` in `size`); a phone has `K` 1 and is as it was.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up, went from the first tap to the last wall at 390 x 844. Others began at later rides, at 360 x 640 (50 points taken at the top, 140 at the bottom) and at 1280 x 800, and got to the last wall too. The ending and two long nights were then played at all three sizes. 22 reloads on the way to the last wall lost nothing that had been won. No page errors.
- Real touches at 390 x 844: three taps, a first ride drummed on the beat, and a touch taken away in the middle.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game as the first touch, five times in a ride, in the middle of a long touch, from the rest screen, the herd, paint, foal, wall and pouch screens, and three times at the last wall. At a leap, a swim and a turn it was tried too: where the game waits for the move, with the finger held down, just after letting go, and right after a slide. A ride that was left stands still until a touch, and is then counted in again with four knocks.

## How long it is

Nine whole games, three by each kind of simulated player, all reached the last wall. Twelve seconds are counted between rides:

| Player | Beats hit | Time to the ending | Hands of 102 | Longest wait for a reward |
| --- | --- | --- | --- | --- |
| Skilled (off by 24 ms) | 99 in 100 | 50 to 51 minutes | 102 | 24 seconds |
| Average (45 ms, forgets 1 in 29) | 95 in 100 | 52 minutes | 98 to 100 | 27 seconds |
| Careless (75 ms, forgets 1 in 10) | 79 in 100 | 51 to 53 minutes | 50 to 60 | 58 seconds |

Real people may be far less even than these bots.

## What is still weak

- Never tried on a real phone or by ear. The delay of the sound is taken from what the browser reports, and what is left is learned from the player's own taps.
- A ride always ends, however badly it is drummed: skill shows in the herd, the hands and the lion, not in failing.
- A reload drops the ride in progress.
- Drawing took 17 to 19 ms a frame with seven horses and no graphics card.

## What must not change

- The save key, `v: 1`, the ids, and the order of rides and horses: saves refer to them.
- No up or down input, no scrolling. A beat counts when the finger comes down; only `pointercancel` takes it back. A tap that rolls up or down a little is still a beat, on purpose.
- What a taken-back touch began is given back (`takeBack`), and the ride stands still.
- The first-time hints are a drawn hand, never sentences.
- What a foal takes from its two parents is really taken from them.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>rest?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `rest` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/120 s. `start(B, {ride})` or `start(B, {night})` makes a ride, `press`, `letGo`, `slide` and `takeBack` are the touches, `step` moves it on. `S.ev` is the list of events, and it must be emptied. `B` is what is saved, `S` the ride. `S.p` is the place in the ride, counted in slots.
2. **Drawing**: stone, `horse`, `animal`, hands, letters made of strokes (`GL`).
3. **Sound**: `wake`, `SND`, `slotMusic`, `music`.
4. **The picture**: `scene` and what it is made of.
5. **State, events, screens, the last wall, touch, keys, the loop.**

## Saving

`horses-on-the-wall-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, blur, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
