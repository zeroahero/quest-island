READY

# Honey from a Tax Office (game-47)

Bees that visit anything that hums.

**How it plays:** hold on something that hums and the swarm settles there; slide sideways to move on; let go and it flies home with what it gathered. At home, tap hums into the comb: neighbours mix into honeys, and each person in town needs one of them. Keys: left and right, Space (home), Enter, M (sound), Esc (stand still).

**In it:** 7 parts of town with a rule each, 45 things that hum, 25 honeys, 20 townspeople with two scenes each, 20 bees with a talent and a bad habit, 6 very large visitors, a silent house, an ending, and seasons after it.

## Run it and test it

- Open `projects/game-47/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-47/test/check.mjs`. It also plays a whole game to the ending with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- One Gemini review, of the code and of pictures: 15 findings. 13 were right or partly right and are fixed, and 2 were left as they are (see below). Gemini has not seen the fixed build. Nobody has played it on a real phone or listened to its sound (only its loudness was measured).
- A robot that sends pointer events to the real page, with the clock sped up, went from the first day to the ending at 390 x 844 and 1280 x 800, in several sittings, with reloads at awkward moments. That was before the review fixes. On the fixed build it played the last part of town to the ending at 360 x 640, with 0.2 to 0.4 seconds between lifting and pressing. No page errors, nothing won was lost.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game as the first touch, out of holds of 0.4 and 1.5 seconds, while the bees fly home, from the comb, the hatching, the doorstep, a visitor and every screen of the ending. Coming back, the place in the story and the comb were as before. At 1280 x 800 the street, the doorstep and the ending were tried the same way, before the review fixes.
- A last look at a computer's window, at 1280 x 800 and 1920 x 1080: every street, visitor, card, choice and screen of the ending was photographed and looked at. The hive, the orders and the captions now grow with the window. At 1920 x 1080 a robot played the first two parts of town from the start; the last trips to the silent house and the ending were clicked through from a saved game.
- Pictures were looked at from 360 x 640 (50 points taken at the top, 140 at the bottom) to 1920 x 960, and on its side at 844 x 390. The street, the comb and the doorstep are laid out afresh for wide windows.

## How long it is

Simulated players, four whole games for each kind and each of five ways to choose bees, with about 32 seconds counted for each evening at home. Every one reached the ending:

| Player | Minutes to the ending |
| --- | --- |
| Skilled | 53 to 69 |
| Average | 54 to 72 |
| Careless | 65 to 80 |

Quite different swarms get through: staying put, flitting, hauling, a mix, and one bee alone. Flitting is a little the quickest. Within a day the longest wait without a drop was about 5 seconds on average.

## What is still weak or broken

- Never tried on a real phone or by ear.
- It runs a little longer than the 40 to 60 minutes it was meant to take, even for some skilled players.
- A reload during a day out drops that day. The evening and everything won are kept.
- Sped up a lot, the page robot plays badly and needs many more days than the simulated players. Near normal speed it kept pace with them for the two parts of town that were tried.

## From the review, left as it was

- A caption looks see-through for a moment: it is fading away, words and all.
- Buildings are cut by the edges of a phone: the street is longer than the screen, and it moves with the bees. A phone now shows about a tenth more of it.
- The orders at the top come close to the sound button on a phone. They don't touch it.

## What must not change

- The save key, `v: 1`, and the ids of things, people, bees and honeys: saves refer to them.
- Only holds, sideways slides and taps. No up or down input, no scrolling. Long lists are pages.
- A press acts on touch down. If the finger moves 8 points up or down within a quarter of a second, or the feed takes it (`pointercancel`), what the press began is taken back (`undo`), and the street stands still (`frozen`) until the next touch.
- While the bees are home and nobody touches, the day does not pass. Nothing counts real time or days in a row.
- What can hatch next is always shown. Nothing is a lottery.
- In the comb, only hums that are in a jar are used up, and an evening can always be skipped.
- First-time hints are a drawn hand, never sentences.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `start(B)` makes a day, `step(S)` moves it on (set `S.hold` and `S.tx`), `settle(B, S)` puts what came home in the book, `jars(comb)` says what a comb makes, `serve(B)` fills the jars and hands them round, `hatch`, `lead`, `eat`, `mend(o)` repairs a loaded save. `S.ev` is the list of events, and it must be emptied.
2. **Wax and dye**: shapes, patterns, cracks, faces, people, bees, jars. `DYED` false draws everything in one dip of indigo.
3. **Things and people**: `A` (what hums), `LOOK` (who lives there).
4. **Scenes**: `scenery`, `GIANT` (the visitors), the silent house, the hive, the wasp.
5. **Sound**: `wake`, `voice`, `beats`, `SFX`.
6. **A day out**: `size`, `bakeDay` (paints the still parts once), `spread` (colour runs into the street), `heard` (events), `drawDay`.
7. **Rooms**: the comb, the scenes, the hatching, the doorstep, the ending. Then touch, keys and the loop.

## Saving

`humming-honey-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. A damaged save is repaired or starts afresh.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointermove, pointerup, pointercancel, keydown, blur, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
