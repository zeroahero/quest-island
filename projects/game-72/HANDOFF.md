READY

# Five People, One Umbrella (game-72)

Get everybody home dry.

**How it plays:** slide sideways to walk (they keep walking), tap a friend to throw them the umbrella, hold to pull everybody in close. Keys: left and right, 1 to 9, Space, M (sound), Enter, Esc, P (a second person). The round button beside the sound stops the walk and opens the menus.

**In it:** 24 streets in 6 parts of town, 9 friends, 8 umbrellas, 35 moments in the album, an ending, and five storms for all nine friends after it.

## Run it and test it

- Open `projects/game-72/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-72/test/check.mjs`. It plays every street and storm with the rules alone, for one person and for five, and then plays the same presses again and compares.

## Which game it is closest to

Searched on 2 January 2027, by name and by idea. Nothing with this name or this way of playing turned up. Two things share something:

- Small games about keeping two people under an umbrella. Shared: an umbrella, and somebody gets wet. Not shared: five or more people, throwing it, becoming whoever catches it, their habits.
- Silly games with friends where things go wrong together. Shared: the mood, and the chain of mishaps. Not shared: climbing, carrying, cooking, monsters, or any of their places, characters and rules.

## For real friends, later

This version uses no network. The rules are ready for it:

- `start({street, five, um, seed, seats})`. `seats` has one entry for each person: a friend's number, or -1 for "whoever has the umbrella". Friends without a person are played by the computer.
- `step(S, presses)`. `presses` is a list of `[who, what, value]`. Nothing else goes in.
- `replay(options, log)` gives the same walk again, and `mark(S)` is one number for the whole state, to compare two machines with.
- The rules use only plus, minus, times, divided by, and rounding down. Sine, powers, the clock and the browser's own chance are not used, because they can differ from one machine to another. `test/check.mjs` watches that.

## What must not change

- The save key, `v: 1`, the ids of friends, umbrellas and moments, and the order of the streets: saves refer to them.
- Only slides sideways, holds and taps. No up or down input, no scrolling. Long lists are pages.
- `cancel` (from `pointercancel`) lets go and does nothing else. In the first 250 ms a touch that goes 8 points up or down is dropped.
- Coming back, everything stands still (`frozen`) and a sign says "Press to walk on". The next touch counts: a tap on a friend throws.
- At the water and at the shore the slide starts afresh (`case'boat'` and `case'ashore'` in `heard`), so a walk never turns into a lean.
- A warning hangs on a string for every bus, goose, gust, hail cloud, sagging awning, wave and bridge. The ring round it is the time left.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function. No libraries, images or network.

- `own.js`: `Page.own({save, button:'#snd', mute:()=>setMute(!B.mute), muted:()=>!!B.mute, still:()=>true, rest:()=>page?48:0, back:()=>resume(), tell:told, show:{start(){demoOn();DM.feed=1},step(){demoStep()},end(){demoOff()}}})`. It is safe with `still`.
- `own.css` hides `#snd` and `#halt` while the feed shows its own names and play button.
- In `own.json`, `uses` is `save`, `setMute`, `B`, `page`, `told`, `resume`, `demoOn`, `demoStep`, `demoOff`, `DM`.
- It plays itself on its own page too (`demoOn`). The real save is put aside in `DM.B` and comes back at the first press.
- What must stop: `requestAnimationFrame(frame)` and the sound (`AC`). `pause()` and `resume()` do both. There are no timers.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`: `FR` friends, `UM` umbrellas, `STREET`, `MOM` the album, `lay` and `storm` lay out a street, `walkAll` where everybody wants to be, `fly` the umbrella, `things` what waits in the street, `sail` the boat, `settle` writes the result, `mend` repairs a loaded save. `S.ev` is the list of events, and it must be emptied.
2. **Drawing**: `TOY`, `HAT`, `face`, `toy` the friends; `canopy` the umbrella; `house`, `PROP`, `ICON`.
3. **The picture**: `layout`, `scene`, `mirror` (the wet road), `over` (the board, signs and bubbles), `heads`.
4. **Sound**: `wake`, `SND`, `music`.
5. **State, events (`heard`), pages, the ending (`theEnd`), touch, keys, first hints (`lesson`), playing itself (`demoOn`), the loop.**

## Saving

`five-people-one-umbrella-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`.

## How hard it is, and how long it takes

Measured with test players that see the same warnings a person sees:

| Test player | To the ending | Streets walked | Worst run of losses |
| --- | --- | --- | --- |
| Careless | 35 to 49 minutes | 34 to 46 | 3 |
| Average | 34 to 38 minutes | 25 to 29 | 2 |
| Skilled | 36 minutes | 25 to 26 | 1 |

That is walking only. Reading the cards and looking around comes on top. After a lost street it rains less, up to half after three in a row.

With real touches on a page (a thumb is slower than the rules alone), the first 20 streets are rarely lost. The last four were lost about half the time at the first try, before the last easing of the rain on the water. The ending was reached that way, and its card was seen.

## What is weak, or not known

- Nobody has played it on a real phone, and nobody has listened to it.
- The friends at the two ends of the row are nearly always the wet ones.
- A full play with real touches was done in parts (streets 1 to 20, and 21 to the ending), not in one sitting.

## Who has looked at it

Gemini, round 1 (2 January 2027): one to play and break it, one to look, one to read the code. Fixed from it: a boat that leaned by itself after a walk, the sound button during the opening, walking back onto the water, a cancelled touch that set the street going, a second player who kept running, no visible way to stop, no title, low houses on a tall phone, hints that covered faces, dark wet faces.

Gemini, round 2 (same day): the three checked each fix. Fixed from it: after a river the umbrella could blow back out of reach, the slide hint looked like a tap (now a track with an arrow), the title was off centre on a laptop, the umbrella marker lay on the house, a gap where the stop button hides, and "touch" on a laptop. These last changes were checked here, not by Gemini.

Left as it is, and why:

- Throwing blindly wins the first street. It does (20 of 20), and it is meant to be gentle. On the other streets tried (2, 3, 5, 7, 10, 14, 19 and 23) it never won in 20 walks each.
- The first press goes on from the picture on the screen, part of the way along the first street, dry and with nothing yet. Every game in the feed starts like that.
- Friends overlap in a crowd. That is the joke, and the row of heads shows who is wet.
