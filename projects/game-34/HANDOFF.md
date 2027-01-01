READY

# Hill Tide (game-34)

Surf hills that roll, on a front door.

**How it plays:** hold to press down the slope, let go to fly, slide sideways in the air to turn over, slide and stay for a long look. In a fold, hold sinks and letting go climbs: stay in the bright place, slide to leave. Keys: Space or down (hold), left and right, Enter, Esc, M for sound.

**In it:** 7 countries, 15 things to ride, 15 turns and landings, 56 dares, 8 kinds of weather, 7 other riders (all played by the computer), 10 passengers, 17 hats, 7 races, 7 hills with names, the mountain, an ending, and night tides after it.

## Added on 1 January 2027

- **Each country has things of its own** (`FEAT`, placed by `feature`): haystacks throw you up, grape vats splash and make everything slippery, whirlwinds turn you over twice, chimney smoke lifts you, frozen ponds are fast, the wind and the rainbows carry you along when you land on them from the air (`railY`, `offRail`). They help with the hill with a name in their own country too.
- **Passengers** (`FARE`) wave at the top of a hill with a "Lift?" sign. Ride past and they get on behind you, say what they would like, and get off with a balloon soon after they are pleased (the quiet ones after seven seconds, nobody later than about fourteen). The first time one is pleased, they give you their hat. Only turns you ask for count against Nan, not a whirlwind's. A fall throws them off.
- **Hats** (`HAT`, `HATD`): 10 given, 6 for daisies. On the pages after the things to ride.
- **Gold** (`DEED`): one thing to do on each thing to ride. Done once, that thing is gold for good and every ride on it starts with a line of two.
- **Races** (`RACE`, `asker`, `race`): every few rides one of the seven others asks, in a row on the card. First to the flag. Each one beaten gives a stripe in their own color for the scarf. Whoever lost is asked again, a little slower. While you are in a fold, the other one waits.
- **The chalk horse** can be ridden after the ending.
- **Looks:** a sky and ground color for each country, three small scenes under the hills of each (`UNDER`, `below`; two under the mountain), and things on the far hills (`FAR`).
- New in saves, all safe to be missing: `hats`, `hat`, `met`, `star`, `beat`, `lost`, `raced`. The numbers of the old dares are the same. The new ones are 6 and 7, and `ASKED` says in which order they are asked.

## Run it and test it

- Open `projects/game-34/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-34/test/check.mjs`. It also rides every named hill and the mountain with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini reviewed it once, on 31 December 2026, by reading the code and looking at pictures and a recording. It did not play it. Of 16 findings 12 were real, 2 partly right and 2 mostly wrong. Everything true in them is fixed, and Gemini has not looked again since.
- The main fixes: the mountain is offered right after the seventh named hill, a slide leaves a fold while the tide goes out, a hill that ducked no longer takes half a minute to cross, the turning hint stays rare, and a held key stays held.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up, reached the ending at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom) and 1280 x 800, went on after it, and was reloaded about 20 times in each run. No page errors, nothing bought or won was lost.
- On a computer, 1280 x 800 and 1920 x 1080: played with a real mouse from the start through every card, and photographed on every kind of screen up to the ending. It fills the window. From 1100 x 700 up, everything is drawn larger (`U` in `size`), so words and cards stay readable. Phones are drawn as before.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game from the cards, from inside a fold and from the last card. At 390 x 844 also from the opening, seven moments of a ride, the middle of a long hold and the top of the mountain. Coming back, everything stood still until a touch.

## How long it is

After this round, with new bots: five whole games by one that times its holds well and five by one that often doesn't, all to the ending, in 26 to 31 minutes. Countries go by a little faster than before, because passengers, rails and races give daisies and dares too. The table is from before this round, with other bots, so the two can't be compared line by line.

Twelve whole games, four by each kind of simulated player, every one reached the ending. Twelve seconds are counted between rides:

| Player | Time to the ending | Longest wait for a reward other than daisies |
| --- | --- | --- |
| Skilled | 29 to 33 minutes | 26 seconds |
| Average | 39 to 44 minutes | 40 seconds |
| Careless | 69 to 93 minutes | 56 seconds |

These bots know the hills ahead. Real people may take longer.

## What is still weak or broken

- Never tried on a real phone or by ear. Drawing takes about 19 to 25 ms a frame without a graphics card, about the same as before this round.
- A reload drops the ride in progress. Daisies and dares of that ride are saved every 5 seconds.
- Being ahead of Cordelia in an ordinary ride, and beating her in a race, depends a good deal on luck with the hills. She slows down a little after each try.

## What must not change

- The save key, `v: 1`, the ids of things and turns, and the order of countries and dares: saves refer to them.
- No up or down input, no scrolling. Long lists are pages, turned with buttons or a slide sideways.
- A finger that moves 8 points up or down in its first quarter of a second is a swipe and is let go (not for a mouse, which can't swipe the feed). Later a hold stays, however the thumb drifts, and `pointercancel` ends it.
- A ride whose touch was taken away stands still (`still`) until the next touch. If that touch had only just begun the very first ride, the ride waits at its start again.
- The mountain stays at one place on the glass until the ending. The horse on it is the progress.
- The first-time hints are a drawn hand, never sentences.
- A fall never ends a ride. A named hill that was missed comes back lower in the same ride.
- Weather odds are in `SKY`.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `panel` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `start(B, {land, mode, seed})` makes a ride, `go` begins it, `step(S)` moves it on, `flip` turns, `mend(o)` repairs a loaded save. `S.ev` is the list of events, and it must be emptied. `B` is what is saved, `S` the ride.
2. **Drawing**: letters made of strokes (`GL`), things (`DRAWN`), people (`person`), what stands on the hills, the horse.
3. **Sound**: `wake`, `SND`, `hum`.
4. **The picture**: all sizes are in the game's own points, which are `U` CSS pixels each (1 on a phone). Camera (`follow`), `ground`, `tubeDraw`, `hud`, `draw`.
5. **State, events, cards (`CARD`), the hand (`teach`), touch, keys, the loop.**

## Saving

`hill-tide-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh, and the game also works with storage blocked.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, blur, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.

## Reviewed for this round
One reviewer looked twice. 14 things the first time (wishes too hard to meet, the teaching hand on rails, prizes covered by other words, races without an order), 8 small ones the second time. All were changed. The changes after the second look were checked with the tests and by looking at pictures, not by the reviewer. Nobody has tried this round on a real phone or listened to it.
