READY

# The Sea Wants Its Floor Back (game-48)

Fetch what the sea left. Then run.

**How it plays:** slide sideways (or hold on one side) to run, tap a thing to fetch it, tap yourself to put down the last thing you picked up. Putting something down is also how it is used. Keys: left and right, Space (fetch), Up (climb), Down (put down), Enter, Esc, M for sound.

**In it:** 7 stretches with a rule of their own, 64 finds, 6 great heavy ones, 8 kinds of tide, 5 kinds of refuge, 7 finds with a use, 10 pieces for the beach house, 3 helpers to buy, 6 levels each of boots and straps, 9 sets with a lasting present each, 9 hats, 8 letters from the sea, folk and rivals all played by the computer, an ending, and a random kind of tide each time after it.

## Second round of work (January 2027)

- **Nan's wish**: a find she would like, always lying out there somewhere. It pays double and then she thinks of something else.
- **Sets** (`SETS`): bring home every find of one and somebody turns up with a present that stays (`has(B,'tea')` and so on).
- **Tips** (`S.tip`, `B.tips`): a big armful, by a whisker, a wish, a set, fish, riding the wave. Added to the money in `sell`, once.
- **The wave as a ride**: caught with a plank or a door, phase `surf`. `S.run` leans, the meter shows how the board lies. Great heavy things slide off as it starts, or a plank would be the whole game. Whatever was held before the ride does not count: it waits for a fresh press.
- **On the sand**: blowholes (`vents`) throw you along, a clam opens and shuts, an octopus swaps the top thing, a letterbox for the set of letters.
- **Two kinds of tide**: fish (run through them and the sea waits longer) and frozen (slippery).
- **A look at the sea bed**: `BEDS` in front, `MIDS` further off, cobbles on Low Street, tiles by the plug, weather far away for each kind of tide. None of it can be touched.
- An older save opens as it is. What it had found counts as brought home.

## Run it and test it

- Open `projects/game-48/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-48/test/check.mjs`. It also plays the first tide, a lost tide and the ending with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, one round through AI Studio on 0ecc931: 8 findings from the code, 8 from pictures and a recording. All 8 from the code were real; two were already fixed by the time it was read, the rest are fixed now. From the pictures: 2 real and 3 partly real, those are fixed; 1 not reproduced (a blank frame, in 456 looks); 2 left as they are on purpose (no instructions at the start, how the opening is framed).
- Gemini has not looked at the fixes. The builder's bots, touch tests and feed tests were run again after them and passed.
- Last check in a computer window, with a real mouse and pictures at 1280 x 800 and 1920 x 1080, every card included: it fills the window and nothing is cut off. Cards and words now grow on big screens, the purse stays in view while a card is open, and the night moon and its light were redrawn.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up, reached the ending at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom) and 1280 x 800, twice each, and went on after it, with 15 to 20 reloads in each run. No page errors, nothing lost.
- Real touches in a copy of the feed, at 390 x 844 only: a swipe up left the game from the opening, seven moments out on the sand, the middle of a resting hold, every card, while waiting for the wave, at the plug and from the last card. Coming back, everything stood still until a touch.

## How long it is

Twelve whole games by each kind of simulated player, every one reached the ending. Fourteen seconds are counted between tides.

| Player | Time to the ending | Longest wait for something new in hand |
| --- | --- | --- |
| Reads the sea | 24 to 45 minutes | 53 seconds |
| Average | 24 to 41 minutes | 53 seconds |
| Careless | 24 to 60 minutes | 59 seconds |
| Timid, home far too early | 40 to 125 minutes | 46 seconds |
| Greedy, always too late | 30 to 167 minutes | 51 seconds |

These bots know every rule from the start. Real people should take longer. That table is from the first round. After the second, with other bots and 10 seconds between tides: a good player 18 to 23 minutes (19 to 20 before), a fair one 20 to 27, a careless one 22 to 26. A very timid one now gets there too, in 69 to 82; before, never. At the ending they have 1 to 9 of the 9 sets.

## What is still weak or broken

- Never tried on a real phone or by ear.
- In the feed, a touch that begins as a quick slide sideways belongs to the game until the finger lifts. So somebody running that way lifts the thumb before the swipe that leaves. A finger that rested a quarter of a second first can flick away at once. That is how `feed/swipe.js` works for every game, not something this page can change.
- A reload drops the tide in progress. What was taken along from the porch is back on the porch.
- An average player and one who reads the sea well finish in about the same time.
- The bots never used the boatman's bell on purpose, and seldom a refuge. Those were tried one by one with the rules alone.

## What must not change

- The save key, `v: 1`, the ids of finds, and the order of the great heavy ones: saves refer to them.
- Tides are fair: when the sea turns (`S.T`), how fast it comes (`S.V`) and the signs before it (line on the horizon 25 s, birds 14 s, puddles 7 s) are the same every time for the same kind of tide. Only rescued fish move the turn, and only later.
- What is left or lost out there drifts nearer to the shore each tide. That is why the great heavy ones can always be brought home in the end.
- The humming shell can't be sold or lost. The ending needs it.
- No up or down input, no scrolling. Long lists are pages.
- `pointercancel` takes back what the touch began and stands the tide still until the next touch.
- The first-time hints are a drawn hand, never sentences.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `panel` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `start(B)` makes a tide, `go` begins it, `step(S)` moves it on, `S.run` and `S.goal` are what the player wants, `putDown`, `sell`, `buy`, `mend(o)` repairs a loaded save. `S.ev` is the list of events, and it must be emptied. `B` is what is saved, `S` the tide; `B` changes only in `finish`, `sell` and `buy`.
2. **Drawing**: `paint` turns a plain drawing into dots. Finds (`DRAWN`), people (`bather`, `FOLK`), what stands out there (`STAND`), the house.
3. **Sound**: `wake`, `SND`, `air`.
4. **The picture**: `sky`, `chunk` (the ground, painted ahead in small pieces by `warm`), `water`, `hero`, `veil` (fog and night), `hud`, `draw`.
5. **State, events, cards (`CARD`), the hand (`teach`), touch, keys, the loop.**

## Saving

`sea-floor-back-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh, and the game also works with storage blocked.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, blur, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
