READY

# Heating Included (game-56)

A dragon in the cellar heats the flats.

**How it plays:** hold on somebody who is cold: the dragon breathes in and the warmth climbs. Let go in the stripe of gold. Tap an open window to shut it, tap the dragon when he needs you. On flights, slide sideways to steer and hold to climb: stars and clouds are high, everything else can be caught at any height. Keys: arrows choose a room, Space (hold and let go; sweeps soot first), W window, P pat or big breath, E moth, M sound, Esc.

**In it:** 34 evenings in 8 parts of the house with a rule each, and six twists on top (a stray at the window, a blizzard, the cat, soot, lights out, frozen radiators), 8 strays who stay, a big breath after seven golden puffs, moths, sparks and a shop with 16 things, 24 tenants with three lines and a gift, 5 dragons, 14 night flights of 4 kinds, 7 repairs, 8 things in the coal, 9 things carried home, an ending, and after it a new egg or more evenings. The egg stays in the house book for whoever chose more evenings.

## Run it and test it

- Open `projects/game-56/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-56/test/check.mjs`. It also plays all 34 evenings with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## What the second round added

- **A twist per evening** (`twistOf`): `stray` somebody at the window in an empty room, needs one golden puff and then stays for good; `storm` a warning, then 11 seconds of colder air and windows blowing open, at the end of every part of the house; `cat` lies in the warmest room, people there fall asleep faster; `soot` sits on a radiator and lets half through until tapped; `dark` only warmth can be seen, sleepers pay double; `ice` lets half through until one puff of 26 or more. A missed stray comes by again on a later cat or soot evening, and after the ending.
- **The big breath** (`grand`): seven golden puffs (`POW`) fill the lamps round the gauge, then a tap on him warms every room at once. The inspector sees it.
- **Sparks** (`S.sp` tonight, `B.sparks` in all, kept in the old boiler): sleepers, more when they fall asleep close together (`lull`), five golden puffs in a row, moths in the cellar, soot, ice, a weathered blizzard, flights. An evening that has to be tried again still pays. The shop (`SHOP`) sells five hats, three things for the neck, five for the cellar and three for the house. None of them changes the rules.
- **The cellar fills up** (`dressCellar`): every gift, toy and find stands on a shelf (`THING`), strays sleep on the floor. All of it is baked into the still picture, so it costs nothing per frame.
- **Flights** (`flyKind`): moths, a ribbon of northern light, cold chimneys to light from low down, geese to slip between.
- Each part of the house has its own sky, roof, chords and step. Thirteen more tenants play something. Dragons raised before fly past now and then.

## Who has looked at it

- Gemini read the code and looked at pictures and a sped-up recording of commit d5c306d. It did not run the game, and it has not seen it since the fixes. It gave 19 findings: 9 on the code, all real, and 10 on the look, 6 real and 4 partly. All were acted on. The largest: a flight steered with the thumb down could hardly catch anything low, the card that says which dragon he has become never showed, and after "More evenings" there was no way to a new egg.
- In the second round one reviewer read the new code and played it in a browser. Ten findings, all acted on: among them gold on ice overheated the room, a swipe up could spend the big breath, and a stray was lost when the evening had to be tried again.
- Bots on the real page after those fixes, at 390 x 844, 360 x 640 and 1280 x 800, got to evenings 13, 11 and 20 with no errors, nothing off the screen, and nothing lost over about 35 reloads each on the two phone sizes. Before the fixes one run passed the ending.
- Nobody has played it on a real phone or listened to its sound.
- In the first round a bot that sends pointer events to the real page, with the clock sped up, reached the ending at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom) and 1280 x 800, chose more evenings after it, and was reloaded about 40 times in each run. No page errors, nothing saved was lost.
- Real touches in a copy of the feed, at 390 x 844: a swipe up left the game as the first touch, from seven moments of an evening, in the middle of a hold and from the card of an evening that went badly. At 390 x 844 and 360 x 640 also in a flight, from every page of the house book, from the card after an evening, from the mending card and from nine moments of the ending. Coming back, everything stood as it was.
- Looked at in pictures at 1024 x 600, 1280 x 800, 1440 x 700 and 1920 x 1080: the scene reaches the edges and nothing is cut off.

## How long it is

Simulated players, four whole games each, after the second round's last rule changes. All reached the ending, with all 8 strays:

| Player | Average time to the ending | Evenings tried again |
| --- | --- | --- |
| Skilled | 44 minutes | none |
| Average | 50 minutes | none |
| Careless | 134 minutes | 27 over the four games |

With the same careless player the version before took 160 minutes, with 42 tried again. Skilled and average players earn about 1,500 sparks from evenings and 1,400 from flights; everything in the shop costs 2,450. The bots see every temperature exactly; real people will be slower.

## What is still weak or broken

- Never tried on a real phone or by ear.
- Reviews, but no second person has played it through.
- The average bot never fails an evening, so it may be easy for a practised player; the third candle is the harder aim.
- A reload drops the evening or flight in progress.
- In one time through, not every tenant tells the third story. More evenings after the ending do it.

## What must not change

- The save key, `v: 1`, the ids of tenants, foods, repairs, strays and shop things, and the order of evenings and finds: saves refer to them.
- No up or down input, no scrolling. The house book has pages, turned with buttons or a slide sideways.
- A finger that moves 8 points up or down in its first quarter of a second is a swipe and is let go. Later a hold stays however the thumb drifts, and `pointercancel` ends it. Either way the breath comes back and no puff is sent.
- An evening whose touch was taken away stands still (`still`) until the next touch.
- First-time hints are a drawn hand, never sentences.
- Nobody is harmed by cold. An evening that is tried again gets milder each time.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- It is live in the feed as `games/heating-included`, with its own tests in `test.mjs` there.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `panel` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`: `evening(B)` makes an evening, `press`, `release`, `cancel`, `shut` and `pet` are all a player can do, `step` moves it on by 1/60 s, `settle` writes it into the book. `flight` and `fly` are the night flights. `B` is what is saved, `S` the evening, `S.ev` the events, which must be emptied.
2. **Drawing**: the colours of warmth, `person`, `PROP`, `dragon`, `food`.
3. **The picture**: `layout`, `bake` (everything that stands still), the heat grid (`spread`), rooms, flight.
4. **Sound**: `SND`, and `music`, in which each warm tenant plays a part.
5. **State, events, cards (`CARD`), the ending, touch, keys, the hand (`teach`), the loop.**

## Saving

`heating-included-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, blur, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
