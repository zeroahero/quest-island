READY

# Two Parts Thunder (game-64)

Mix the ore, then hammer what comes up.

**How it plays:** tap lumps into the pot, hold the bellows and let go in the yellow, slide sideways to pour after the goose, hit each bump when it is fullest, tap to dip it, hand it over. Keys: 1 to 9 and 0 (the first ten lumps), Backspace (tip the pot out), Space or Enter (bellows, pour, hammer, water, rock), left and right (pour, book pages), 1 to 3 (customers), Esc (close the book), M for sound.

**In it:** 37 orders, 12 lumps, 7 kinds of thing, 66 alloys, 24 finds, 5 hammers, free making, an ending, strange orders after it.

## Run it and test it

- Open `projects/game-64/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-64/test/check.mjs`. It also plays a whole game with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, 31 December 2026, two rounds on the same version, 686b79c. It has not seen the fixes.
  - The code and still pictures with a sped-up recording: 14 findings, 10 real, 2 partly right, 2 wrong.
  - Playing it on a phone and a laptop size, looking at it, and reading the code: 18 findings, several the same as above. The real ones led to a change. The worst was new: a quick tap after the first spoon could skip the first new lump. The player got as far as the first few orders, not the later lumps or the ending.
  - One finding of both, too many bumps at once, came from a picture staged with all 12 lumps. It is replaced by a moment from play.
  - The rule faults have a line in `test/check.mjs`.
- A bot that taps the real page, with the clock sped up, reached the ending at 390 x 844, 1280 x 800 and 360 x 640 (50 points taken at the top, 140 at the bottom), went on after it, and was reloaded 3 or 4 times in each run. No page errors, nothing served was lost.
- In a copy of the feed, at 390 x 844 and 360 x 640: real touches swiping up left the game from the pot, the hammering, the counter, the book, the rock and the ending, and it was as before on return. The feed's own tests for sound, saves, wandering taps and a computer window passed too.
- Mouse, keys, five damaged saves and blocked storage: no errors.
- With a real mouse at 1280 x 800 and 1920 x 1080: the first piece, the rock, a mixed order, the book, free making and the ending (jumped to).
- Thirty impatient players tapping at different moments after the first spoon all got the new lump.
- Pictures looked at from 360 x 640 to 1920 x 1080.
- Nobody has played it on a real phone or listened to its sound.

## How long it is

One whole game by each kind of simulated player, three games each. The bots know the mixtures' rules; real people will probably take longer.

| Player | Time to the ending | Stars, of 111 | Longest wait for something new |
| --- | --- | --- | --- |
| Skilled | 22 to 29 minutes | 108 to 110 | 3.9 minutes |
| Average | 28 to 33 minutes | 99 to 103 | 3.6 minutes |
| Careless | 47 to 53 minutes | 63 to 65 | 4.3 minutes |

Drumming on the bar without looking earns no star (0.26 to 0.35, where one star needs 0.45).

## What is still weak or broken

- Never tried on a real phone or by ear.
- The longest wait counts new lumps, finds, hammers and alloys only. Every piece still brings its own answer from the customer.
- The first order card on a phone has an empty half: it has nothing to ask for yet.
- Painting the scene again takes 0.06 to 0.1 seconds when the window changes size.
- Closing the page in the middle of a piece drops that piece. Everything handed over is kept.

## What must not change

- The save key, `v: 1`, the numbers of the orders (`n`), the ids of the lumps and the order of the finds: saves refer to them.
- No up or down input, no scrolling. The book is pages, turned with buttons or a slide sideways.
- A finger that moves 8 points up or down in its first quarter of a second is a swipe, and what it touched is taken back. `pointercancel` does the same.
- After that the metal stands still (`still`) until the next touch, which only wakes it.
- The water acts when the finger lifts, so a swipe over it does not dip the piece.
- The first-time hints are a drawn hand, never sentences.
- Every order must have a mixture from the lumps the player has by then: the check covers all of them.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>scr==='shop'||scr==='book'?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `scr` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `work(order, pot, seed, part, hammer)` starts a piece, `step(G)` moves it on, `letBlow`, `hit`, `lift` act on it, `quality(G)` says how good it is, `serve(B,G)` hands it over, `mend(o)` repairs a loaded save. `song` places the bumps: each lump has its own. `G.ev` is the list of events, and it must be emptied. The orders and all other words are at the end of this part.
2. **Art**: the lumps, the things, the people, what the metal does (`FX`).
3. **View**: layout (`size`), the backdrop, pot, anvil, smith, bumps.
4. **Sound**: `wake`, `SND`.
5. **State, counter, book, pot, ending (`fin`), the hand, touch, keys, the loop.**

## Saving

`two-parts-thunder-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh, and the game also works with storage blocked.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, blur, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
