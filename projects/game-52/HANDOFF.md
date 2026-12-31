READY

# Small Emergencies (game-52)

Be somebody's reflexes for one ordinary day.

**How it plays:** a panel folds open, something is about to go wrong, and one red arrow shows the move: press, hold, let go, or slide sideways. A crossed-out hand means: do nothing. Three breaths; seven in a row gives one back. With none left Ms. Plinth sits down for a moment and carries on from the start or the middle. Keys: Space, Left and Right, 1 to 5 to choose. With two or three at once, Space goes to the one that is ready for it.

**In it:** 91 small emergencies with 3 forms each, 8 large ones in 5 steps, 15 moves, 8 parts of the day on two sides of the card, 6 other people, 48 stars, 24 things for the pocket, an ending, and a Tuesday that is new each time.

## Run it and test it

- Open `projects/game-52/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-52/test/check.mjs`. It also plays the whole day to the ending with the rules alone (`test/player.mjs` is the made-up player).
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, on 31 December 2026: one review of the code and one of the pictures and a recording. It did not play the running game. Of its 18 findings 15 were real and 3 partly right, and all were dealt with. The worst: in the dentist's queue two of the three forms only counted a press on the wrong number.
- After those fixes everything below was run again, except 844 x 390. Gemini has not seen the fixes.
- Last look in a computer window, with a mouse, at 1280 x 800 and 1920 x 1080: every screen between parts, the ending, all 91 emergencies and every step of the large ones. Fixed: three arms that ended in mid-air, and small words on the screens between parts in a large window.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up and 0.2 to 0.4 seconds between lifting and the next tap, reached the ending at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom), 844 x 390 and 1280 x 800, with 11 or more reloads in each run. No page errors, nothing won was lost.
- Keys alone finished six parts, the ending among them, at 1280 x 800 and 1920 x 1080. All 15 moves could be made with keys.
- Each of the six other people and one endless Tuesday were played to their end at 360 x 640.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game as the first touch, in 8 kinds of emergency from six places, out of a hold, from the map, the album, the rest and the finished card, and in the ending. Coming back, everything stood as it was.
- Blocked storage and 13 damaged saves: it starts or repairs itself. Reduced motion: every emergency drawn to its end without errors.

## How long it is

Twenty whole days by each kind of simulated player, with 9 seconds counted between parts. All reached the ending:

| Player | Time to the ending | Sit-downs | Stars of 48 |
| --- | --- | --- | --- |
| Skilled | 27 to 29 minutes | 0 | 43 |
| Average | 28 to 33 minutes | 1 | 36 |
| Careless | 47 to 72 minutes | 36 | 27 |

## What is still weak or broken

- Never tried on a real phone or by ear. The speed on a real phone is not known. The heaviest pictures (a crowd at the wedding) draw about 330 shapes and 420 lines a frame. The game lowers its own sharpness when frames are slow.
- The bots finish sooner than the 40 to 60 minutes it was meant to take, except careless ones. Real people may be slower.
- For careless players the third forms of the cork, the drool and the thump are the hardest: about one in four is won.
- A swipe that starts in the last quarter of a second before a part ends keeps the result.

## What must not change

- The save key, `v: 1`, the ids in `EM`, and the order of `BIG`, `PARTS`, `POCKET` and `FOLK`: saves refer to them.
- Only taps, holds and sideways. No up or down input, no scrolling. The album has pages, turned with buttons.
- A press counts on touch down. If the finger moves 8 points up or down within a quarter of a second, or the feed takes it (`pointercancel`), the state from before the press is put back (`undo`). Later than that the game only waits (`still`) and nothing is lost.
- Every move is shown by its arrow, never by a sentence.
- The ending is the one emergency where doing nothing is right. It must not be possible to lose it.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told0})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `panel` and `told0`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `EM` and `BIG` are the tables, `make` and `mk` make one emergency, `step`, `press`, `move`, `drag` and `lift` play it. `setup(B, n)` puts a part together, `deal` shows the next, `advance` moves time on, `told` counts a result, `again` starts after a rest, `settle` writes a finished part in the book, `mend` repairs a loaded save. `R.ev` is the list of events, and it must be emptied.
2. **Drawing tools and people**, then the rooms (`ROOM`).
3. **The emergencies' pictures**: `ART`, `BIGART`.
4. **Sound**: `wake`, `SND`, `music`.
5. **The view**: `layout`, `scene`, the arrows (`cue`), the ending, the top line (`hud`), the screens between parts (`CARD`).
6. **State, events (`heard`), touch, keys, size, the loop.**

## Saving

`small-emergencies-1` in `localStorage`, always in try/catch, with `v: 1`. A part in progress is saved at each new emergency, and `out` says that she had no breath left, so a reload opens on the sit-down. The sound setting is `B.mute`. A damaged save is repaired or starts afresh.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: keydown, keyup, blur, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
