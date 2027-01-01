READY

# The Whale's Barber (game-41)

Tidy up whales, one breath at a time.

**How it plays:** tap, hold, or slide sideways. Every sort of thing comes off in its own way. The ripple of the last one lights what comes next: go on with something lit and the breath goes on.

## Run it and test it

- Open `projects/game-41/game/index.html` in a browser. Nothing to install, nothing from the internet.
- Quick check: `node projects/game-41/test/check.mjs`. It also plays the whole game with the rules alone.

## Added on 1 January 2027

- **Finishing touches** (`TOUCH`, `SITS`, `dress`, `wears`): four places, six each, three offered after a first visit, all six later under Friends. Kept in `B.look[guest] = [top, face, back, tail]`, -1 for nothing. `B.due = [guest, visit]` brings the choice back when the page went away in the middle of it.
- **Favors** (`S.ask = {i, j, end, half, ok}`): in one stretch of most visits after the fourth, never the first stretch and never from the Rock. Something last (`end` 1, half of them), two in a row (2), or something first (0). Two in a row are only asked for when neither lies under a third thing. `lay`'s own walk does all three, so a favor and one breath always go together (172 sittings checked). `S.wish` counts them, one pearl each. The drawn hand and Dot never point against a favor (`heed`).
- **Nib** (`S.nib`, `S.nibs`, `S.big`): swims by once in a visit, after the second thing. After a tap (or the N key) he circles the barber, and the first time the breath breaks he lights everything that is left (`hush`). When he was not needed he swims up with the blow and leaves a pearl. Missing him costs nothing.
- **The swim past** (`swimOff`, mode `off`): after the card the whole guest swims by in everything it wears, says goodbye, and the barber lifts his hat. A tap hurries it. Cards that are still to come are kept in `B.more`.
- **The shop** (`PROP`, `PROPD`): pearls 80 to 180 put six things on the rock. Nothing is saved for it: it follows from `B.pearls`.
- **A color for each guest** (`PAPER`, `tint`): laid over the finished picture once, never while drawing a frame. Between two stretches the painting is spread over a few frames (`bakes`) while the guest is under water.
- Saves from before open as they were: every new field may be missing.

## Who has looked at it

- Gemini, one round: one reviewer read the code, one looked at pictures and a recording. 16 findings: 11 real and 2 partly right, all fixed; 3 were wrong. Neither played the running game, and Gemini has not seen the fixes.
- A second reviewer played the game as of 1 January 2027 twice, with real pointer events: 7 and 5 findings, all fixed.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up, went from nothing past the ending at 390 x 844, 360 x 640 (50 taken at the top, 140 at the bottom) and 1280 x 800, with 8 or 9 reloads each. No page errors. After the fixes it was run again at 360 x 640 and 1280 x 800.
- A whole sitting was played with keys alone. Damaged sittings in a save are dropped without an error.
- Real touches at 390 x 844: a swipe up from a barnacle, weed, mussels, crab, net and cork gives back what it began; a touch that is taken away never counts as letting go.
- Real touches in a copy of the feed, at 390 x 844: a swipe up left the game from a patch, a held breath, a long hold (quick flick), the blow, the result card, the bay, tools, shelf, friends, the ending and the last card. At 360 x 640: from the held breath, the result card, the bay and its cards. Coming back, everything stood as it was.

## How long it is

Whole games by simulated players, 14 seconds counted between sittings. These bots know every move and see the patch at a glance, so real people will take longer.

| Player | Time to the ending | A sitting, middle |
| --- | --- | --- |
| Skilled | about 35 minutes | 36 seconds |
| Average | about 47 minutes | 50 seconds |
| Careless | about 57 minutes | 64 seconds |

Skilled ones get three pearls nearly every time, average ones usually two, careless ones often one.

## What is still weak or broken

- Never tried on a real phone or by ear.
- Three stretches in a sitting were tuned with bots, not people.

## What must not change

- The save key, `v: 1`, the order of `GUEST`, `FIND_`, `LODG_` and the ids of tools and things: saves refer to them.
- `lay` walks one good way through before anything else is placed. That is what makes one breath always possible: keep `near` the same in both places.
- Only the last ripple counts (`light`). Letting older ones count takes the puzzle away.
- No up or down input. In the first quarter of a second a move up or down takes the touch back (`takeBack`); after that the hold stays, and `pointercancel` only drops it.
- `B.end` is set when the last sitting is paid, `B.saw` when the ending was watched. A reload in between shows the ending again.
- The closed eye in the rock is meant to be missed.

## Computer windows, checked last

- Every card, a sitting, the bay, the ending and the last card were looked at in pictures at 1280 x 800 and 1920 x 1080, some also at 1024 x 620 and 1366 x 768. From 900 wide and 470 of free height (`wide()`), `#card` gets the class `wide`: guests side by side, single cards in the middle, all sized with `zoom` (`grow()`). Phones never get it.
- `bake` now paints the guest above the window's top edge too (`TOPS`), so nothing is cut straight when it sinks.
- Played past the ending again by the bot at 1920 x 1080, 1366 x 768, 1280 x 800 (also with 62 taken at the top and 206 at the bottom) and 390 x 844 (50 and 140): no page errors, nothing spilled, no small buttons. In a copy of the feed at 1280 x 800, swipes left every card.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function. No libraries, images or network.

- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` is `save`, `setMute`, `B`, `panel` and `told`.
- Save key `whales-barber-1`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. `B.cur` is the sitting in progress. Damaged saves are repaired by `mend` and `good`.
- `pause()` saves, stops the loop and the sound; `resume()` starts them. Both can be called twice.
- Listeners outside its own elements: pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, blur, resize, pagehide on `window`; visibilitychange on `document`; change on the reduced-motion query.

## Layout of the script

1. **Rules** (`/* SIM` to `/* END SIM */`): `begin`, `touch`, `slide`, `letGo`, `step`, `hears`, `path`, `settle`, `mend`. `S` is the sitting, `B` what is kept, `S.ev` the events, which must be emptied.
2. **Words.** 3. **Drawing** of guests (`guest`), pictures under them (`mark`), things (`thing`). 4. **Sound**, with the tunes. 5. **The picture** (`draw`, `endScene`). 6. **State, events, cards, the hand (`teach`), touch, keys, the loop.**
