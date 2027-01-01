READY

# Storks, Please Hold (game-59)

Traffic control for storks, one at a time. Finished, played to its ending by programs, reviewed three times.

**How it plays:** tap a flyer and it flies on. One flyer in each piece of sky. The one with the flag has right of way.

**In it:** 36 shifts, 21 evening shifts, 7 towers, 11 skies, 16 flyers, 9 passers-by, a street of 24 things, 12 things for the sill, 20 finds, an ending, and after it always two new skies to choose from.

## New on 1 January 2027: stamps, the street, evenings

- **Stamps.** One for every landing. Without ever stopping at a lamp: more, up to five in a chain (`S.ch`, the small yellow dots). Five more for a golden parcel, which melts when it waits (`MELT`). Two more for every fifth in a row. On the card after a won shift five for everybody on time and ten for nothing spilled. Evenings and the wild sky pay double (`pay`). Nothing takes stamps away: a lost shift and one left halfway keep them (`bank()`).
- **The street** (`TOWN`, `CARD.town`): the three cheapest missing things can be had. What is built also stands among the roofs in every sky, the newest first. When it is full: lanterns, 50 stamps each.
- **Passers-by** (`PASS`, `greet`, from the fourth shift on): a tap does something good, no tap does nothing. Greeted three times (`STAY`) they live in the street and hop when tapped. Their chance is their own (`S.pq`), so the timetables stay as they were searched for.
- **Evenings** (`EVES`, numbers 200 and up): three in each tower once all its shifts are done. Saved in `eve` and `eart`, apart from `got`.
- **New skies** (`newSky(n, v)`): a calm one with many passers-by, a wild one that is faster and pays double.
- **New skies to fly in:** `braid`, `slope`, `neck`.
- **Old saves:** every new field has a default. Everybody who ever came down has brought one stamp, 400 at most.
- Cups, beads and lamps are kept as small pictures and painted again only when they change.

## Run it and test it

- Open `projects/game-59/game/index.html` in a browser. Nothing to install, nothing from the internet.
- Quick check: `node projects/game-59/test/check.mjs`. It flies all 36 timetables and makes sure there are never two flyers in one piece of sky.

## Who has looked at it

- Gemini, through AI Studio, on 31 December 2026 (code, pictures and a recording): 18 findings, 10 real, 6 partly, 2 wrong or nearly so. What was real is fixed.
- Gemini again, the same day, by playing it and reading it: 21 findings, about half of them the same ones. New and fixed: a waiting flyer cut off at the right edge at night, a sound button too dark to see, a promise that launched somebody into a taken pond, a card that could be pressed by a tap meant for the sky, a shift that ran on before the first touch after a reload, and small things in the lists.
- Not changed, on purpose: `touch-action: none` (the feed takes the swipe itself), and the lamp oil, which only counts lamps that are open or promised at the same time.
- Nobody has played it on a real phone or listened to its sound.
- A program that sends pointer events to the real page, with a pause of 0.25 seconds or more between taps and the clock sped up, reached the ending and went on into new skies at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom), 1280 x 800 and 1920 x 1080. The first three were reloaded again and again on the way. No page errors, nothing won was lost.
- An earlier version, before the main rule and the timetables were corrected, also did so at 844 x 390.
- A program with a real mouse at 1280 x 800 and 1920 x 1080, in real time, from a fresh start: two shifts, every page, mute and back.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game from seven places in the middle of a shift and out of a hold, and from the choice of a new thing, the towers, the window sill, the screen after a won and a lost shift, and the ending. Coming back, everything stood as it was.

## How long it is

Eight whole games by each kind of simulated player, by the rules alone, with 12 seconds counted between shifts. Every one reached the ending:

| Player | Time to the ending | Most losses in a row | Shifts with all three marks at the first win |
| --- | --- | --- | --- |
| Skilled | about 49 minutes | 0 | 31 to 35 of 36 |
| Average | 49 to 50 minutes | 0 | 24 to 28 |
| Careless | 50 to 56 minutes | 6 | 16 to 25 |

Real people may be faster or slower.

## What is still weak

- Never tried on a real phone or by ear.
- The ponds (shifts 6 to 10) are the hardest part, and they come early. Careless simulated players lose there most.
- Outside the ponds even careless players rarely lose a shift. What they miss is the triangle and the square.
- After a reload the sky stands still at the first waiting flyer until somebody touches it, so nobody gets late unseen.
- Closing the game drops the shift in progress. Its stamps stay.
- The program players earn nearly the same number of stamps whether they are good or average. Only careless ones earn less.

## What must not change

- The save key, `v: 1`, the order of the flyers in `FLY`, of the shifts and of the finds: saves and posters refer to them.
- `TT` and `TE` in the rules: the gap and seed of every timetable were searched for by a program. After any change to the rules, run `test/check.mjs`; it says which can no longer be flown.
- Only taps, and no arrow up or down. No up or down input, no scrolling. The towers are pages, turned with arrows or a slide sideways.
- A tap acts on touch down. If the finger moves 8 points up or down within a quarter of a second, or the feed takes it (`pointercancel`), the state from before the tap is put back (`undo`). Buttons between shifts act when the finger lifts.
- A lamp turns yellow with an exclamation mark when the pond behind it is taken (`barred`). Sending somebody there anyway is allowed, and ends in a tangle.
- A promised piece of sky (`go` is 2) is not a free one (`go` is 1).

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `panel` and `told`.

## Layout of the script, in order

1. **Rules**, `/* SIM` to `/* END SIM */`: flyers, skies, towers, shifts, `start(o)`, `step(S)`, `tap(S, id)`, `goalsOf(S)`, the saved book (`fresh`, `mend`), `newSky(n)`, and `helper`, who tries new skies out. `S.ev` is the list of events and must be emptied.
2. **Shapes and flyers** (`DRAW`). 3. **Sound** (`SND`, `music`). 4. **The picture**: `measure`, `lay`, `bake` (the still background), `drawSky`, `hud`.
5. **State, events (`heard`), screens between shifts (`CARD`), the ending, the drawn hand (`findHint`), touch, keys, the loop.**

## Saving, putting away, bringing back

- `storks-1` in `localStorage`, always in try/catch. The sound setting is `B.mute`. A damaged save is repaired or starts afresh.
- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again; the shift stands still until the next touch. Both can be called twice.
- Listeners outside the game's own elements: pointermove, pointerup, pointercancel, keydown, blur, resize, pagehide and pageshow on `window`, visibilitychange on `document`, change on the reduced-motion query.
