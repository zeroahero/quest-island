READY

# Wrong Side of the Light (game-43)

Cut coloured glass and mend a dark town.

**How it plays:** tap a pane, tap where it goes. Tap it again to turn it. Slide sideways: a cutting line moves over it; tap to cut. Both halves are real. Taking back is free, a held press on it goes back to the start. Keys: left and right, up (turn), X (cut), down (the next place it may go), Enter (put in), U, L, M, Esc.

**In it:** 8 houses of 8 windows. Each house adds one idea: cutting, two windows from one bench, cuts on the slant, two colours laid over each other, cracks that run on, glass that goes in back to front, two sorts that will not touch, windows that turn. Leftover glass goes into the tower's round window, which is the ending. Then: dares (new glass, the fewest cuts and not one more), new windows for the tower without end, a workshop for windows of your own that can be broken and mended, 8 small finds caught in the glass.

## Run it and test it

- Open `projects/game-43/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-43/test/check.mjs`. It proves the fewest cuts of all 64 windows again and plays each one that way with the game's own moves.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini reviewed the code, pictures and a recording once: 16 findings, 14 of them real, one partly, one mostly wrong. All the real ones are fixed; the stove behind the window frame at 360 x 640 was left as it is. The fixes were checked by the builder, not by a second review. The worst was that none of the 8 finds could be found.
- Last check on 31 December, every screen at 1280 x 800, 1920 x 1080 and 390 x 844: the picture fills the window and nothing is cut off. Two faults were found and fixed. In the town only the top few points of a house could be tapped (the bots happened to tap exactly there). On a big computer window the game now grows as a whole, as if it were 1280 x 800 seen from nearer (`zoom` in `fitScreen`); a window that is taller than wide is not touched.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends mouse pointer events to the real page, with the clock sped up, mended every window and reached the ending: houses 1 to 4 at 390 x 844, 5 and 6 at 360 x 640, 7 and 8 and the ending at 1280 x 800, with reloads in the middle of windows. No page errors, nothing lost. The whole game was also played in one go at 390 x 844 with 50 points taken at the top and 140 at the bottom: 64 windows, 1,279 taps, 11 reloads, the ending.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game from the first touch, a pane, the window, with the cutting line out, a house's card, the town, the workshop and a night window. Coming back, everything stood as it was.
- Broken and old saves, blocked storage and reduced motion: it starts and can be played.

## How hard it is

Three simulated players in Node, all 64 windows:

| Player | Windows with the fewest cuts | Cuts over the fewest, on average |
| --- | --- | --- |
| Skilled (tries up to 12 ways) | 54 | 0.3 |
| Average | 36 | 0.8 |
| Careless (cuts anywhere) | 9 | 8.5 |

A window is won with any number of cuts, so nobody is held up. Time was not measured with these players: 64 windows at 30 to 60 seconds would be 35 to 65 minutes, and the ending needs only 6 of 8 windows in each house. That is a guess.

## What is still weak or broken

- Never tried on a real phone or by ear.
- In the house of the brothers (7), wasteful cutting can leave red crumbs that will not go in without touching. Taking back or taking a pane out solves it, but nothing says so.
- At 360 x 640 in the feed the windows are small.
- A dare, a night window or a broken window of your own is not kept over a reload: the game opens on the last house instead.

## What must not change

- The save key, `v: 1`, the order of houses and windows, and how a pane is written down (`write`, `read`): saves refer to them.
- No up or down input, no scrolling. A finger that moves 8 points up or down in its first quarter of a second is let go, and what it began is taken back. `pointercancel` does the same.
- A slide that began sideways stays the game's until the finger lifts. That is the feed's own rule.
- New moves are shown by a drawn hand, never by sentences.
- The number of gold notches is the proved fewest. If a window's glass changes, prove it again (`check.mjs`).

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>calm||mode==='card'&&cardT>4?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `calm`, `mode`, `cardT` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`: the net of small triangles, cutting, `ways`, `fill`, `fewest` (the proof), `make` (new glass), `openWindow` and the moves. No page access.
2. **The town**: `TOWN`, the pictures and their glass.
3. **Drawing** glass, lead, faces and people. **Sound**. **The picture**: layout, room, bench, then every frame, the town, the ending.
4. **State, windows, buttons, the hand, the workshop, touch, keys, time.** The last lines start the page.

## Saving

`wrong-side-1` in `localStorage`, always in try/catch, with `v: 1`, after every move. The sound setting is `B.mute`. A damaged save is repaired or starts afresh.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- Listeners outside the game's own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, resize and pagehide on `window`, visibilitychange on `document`, change on the reduced-motion query.
