READY

# Bury a Teaspoon (game-19)

Bury odd things and pick what comes up.

**How it plays:** tap bare earth to bury what is in hand, hold a shoot to water it and let go when the water reaches the sleeping thing, tap the grown plant to pick it. Drag sideways to walk along the bed. Keys: left and right go from hole to hole (and turn pages), Space (hold it to water), Esc, 1 to 9 for the tray, M for sound.

**In it:** 24 things to bury, 41 crosses, 5 stretches of bed (26 spots), 5 neighbours with 5 story orders each, 4 visitors, 6 kinds of weather, 8 tools, 5 pieces of a label, a locked box, an ending, and a second bed after it.

## Run it and test it

- Open `projects/game-19/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-19/test/check.mjs`. It also buries, waters and picks a teaspoon with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini has reviewed it twice: each time one played, one looked and one read the code. What was real is fixed. The second look found no fault left in the pictures and confirmed every fix in the code. It has not seen the last small fixes made after it.
- Those who played got no further than the first stretch. The rest has only been played by the builder's bots.
- Left as it is on purpose: on a laptop the notes stand at the top left (in the middle they lay over the neighbour), and a tall plant can stick out past the edge of a phone, because the bed goes on that way.
- Nobody has played it on a real phone or listened to its sound.
- A bot that touches the real page has reached the ending at 390 x 844, 360 x 640 (with 50 points taken at the top and 140 at the bottom), 1280 x 800 and 1920 x 1080, without page errors.
- It fills the whole window at 1024 x 600, 1440 x 900, 1920 x 1080 and 2560 x 1080: no button, panel or card is cut off, the second bed and the ending included.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game from every place tried (opening, thirsty and ripe plants, in the middle of a long hold, tray, panels, cards, ending).

## How long it is

Eighteen whole gardens, six by each kind of simulated player, every one reached the ending:

| Player | Time to the ending | Longest wait for a reward |
| --- | --- | --- |
| Skilled | 22 to 27 minutes | 1.2 minutes |
| Average | 28 to 40 minutes | 1.4 minutes |
| Careless | 54 to 92 minutes | 4.3 minutes |

These bots never stop to read or look around, so real people will take longer.

## What is still weak or broken

- Never tried on a real phone or by ear.
- A tap on a visitor that stands in front of a plant sends the visitor off first. The plant needs a second tap.
- In the builder's own test of a reload during the ending, the ending failed to come back once, on a busy computer. It came back in the 39 tries after that, and the cause was not found.
- Drawing took 11 to 18 ms a frame at phone size and up to 38 ms at 1280 x 800 without a graphics card.

## What must not change

- The save key, `v: 1`, the ids of plants, tools and neighbours, and the order of the spots: saves refer to them.
- No up or down input and no scrolling, anywhere. Long panels are split into pages that slide sideways.
- A finger that moves 8 points up or down in its first quarter of a second is a swipe and is let go. Later than that a hold stays, however the thumb drifts, and `pointercancel` ends it.
- A pour that is taken away by a swipe waits where it was, so nothing is lost.
- It opens in the bed. For somebody coming back, time stands still until the first touch (`resting`).
- The second bed always shows its way back: an arch at its left end, and a tab when that is out of sight.
- `touch-action: none` stays. The app reads the fingers itself, and the swipe tests above pass with it.
- The first-time hints are a drawn hand, never sentences.
- With the wide rose, a plant next door stops drinking at its own right depth, and counts as one drink (`rose`).
- A cat asleep in catnip never takes a tap meant for a plant that is thirsty or ripe (`shy`).

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js` needs `still: () => true`, because no movement up or down belongs to the game, and `back() { resting = true }`: `Page.own({save, back(){resting=true}, button: '#snd', muted: () => !!S.mute, mute: () => setMute(!S.mute), still: () => true, tell: () => …})`.
- In `own.json`, `uses` was `save`, `S`, `KIND`, `ORDER`, `WHO`, `resting` and `setMute`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `fresh(seed)` starts a garden, `step(S)` moves it on, `mend(o)` repairs a loaded save. `plant`, `pour`, `stop`, `waitPour`, `pick`, `takePod`, `buy`, `getTool`, `shoo` are what a player can do. `S.ev` is the list of events, and it must be emptied. `KIND`, `ORDER`, `TOOL`, `WHO` hold the content.
2. **Icons**: every buried thing, drawn in code (`PIC`), and how each one grows (`GROW`).
3. **Ink and watercolour**: plants and cards, kept as pictures.
4. **Neighbours and visitors**, and the drawn hand.
5. **The view**: camera, sky, walls, earth, plants.
6. **Sound, tray, panels, cards, touch, events, the ending, the loop**: `down`, `move`, `up`, `events`, `tick(dt)`, `frame`, `boot`.

## Saving

`bury-a-teaspoon-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `S.mute`. A damaged save is repaired or starts afresh, and the game also works with storage blocked.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- `setMute(true or false)` changes the sound.
- Listeners outside the game's own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, resize, blur and pagehide on `window`, click and visibilitychange on `document`, change on the reduced-motion query.
