READY

Where it stands on 31 December 2026: finished, reviewed once from outside, and what the review found is fixed. The bots reach the ending. A person still has to play it on a real phone and listen to it.

# Smells by Appointment (game-33)

Catch smells in jars. Sell people their memories.

**How it plays:** hold to open the jar and let a ribbon of smell curl in; let go before the muck arrives. Tap a jar to offer it to the person on the quay: their wish goes round their head as a ribbon. Slide sideways to set the price, watch the eyebrow, let go to agree.

**In it:** 7 quarters and one that shows only at low water, 46 smells (14 blends), 24 regulars with three wishes each, 4 rival merchants, 8 festivals, 11 rooms for the boat, 12 ornaments, an ending, and changing ports at sea after it.

## Run it and test it

- Open `projects/game-33/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-33/test/check.mjs`. It also plays six short days without a screen.
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.
- `pictures/staged-1` to `staged-8` were set up on purpose, not met in play: first moment, a catch, a regular, the map, the evening, the last scene, High Water on a laptop, dusk in Paper Row.

## Who has looked at it

**Gemini**, once, on 31 December 2026 (commit d442309, the code and pictures): 18 findings. 12 were right, 5 partly right, 1 wrong. Fixed: the woman in gray was announced a day before she came; a jar was lost when a stop was tapped, or the page reloaded, while the full shelf asked its question; heard wishes were forgotten after a reload; the ending could be played twice; notices lay over the evening page and speech bubbles; bubbles had no tail; two buttons lay on the merchant; and smaller ones. A hold that the phone takes away now pauses until the next touch. Kept on purpose: the Baron takes no time but pays half, and the next stop peeks in at the edge. Nobody outside has looked at the fixed version yet.

**The builder and the builder's bots:**
- A bot played the page itself through real touches (a mouse on the laptop size), on a sped-up clock, from a new save past the ending, on this version: at 360 x 640 with pretend phone edges and 3 reloads, at 390 x 844, and at 1280 x 800. No page errors. The bot does not see: it knows where things are. On the first version another run started after the ending and spent 6 days going from port to port.
- Bots on the rules alone, 12 games each: all 36 reached the ending. Average player 47 minutes, skilled 49, careless 65. Longest wait between rewards: 0.9, 0.7 and 1.9 minutes. The times are estimates, with a few seconds counted for each tap and choice and nothing for reading.
- A small test for each fault the review found.
- Computer window, checked last: a new start with a mouse, and pictures of every panel and the ending, at 1280 x 800 and 1920 x 1080. It fills the window and nothing is cut off. On windows taller than 800 the street, people and shelf now grow, up to 1.4 times. After that change the bot reached the ending again at 1920 x 1080, 1280 x 800, 390 x 844 and 360 x 640, and the phone layout is the same as before to the pixel.
- After that, two small changes: the hand that teaches the price now lies above the slider, and the speech bubble hangs nearer to the speaker on big windows. Then again: the ending at 390 x 844; 20 days at 1920 x 1080, stopped by the time limit one thread short; no page errors; and the swipes in the copy of the feed.
- Real touches in a copy of the feed, on a phone size: a swipe up left the game from the jar, a held jar, a customer, the shelf, the price (just touched, and held), the stops, the book, the map, the evening and three cards of the ending. Nothing had changed on coming back. A slowly drifting thumb keeps its hold.
- Every panel and page was measured at 360 x 640 with pretend phone edges (50 above, 140 below), 390 x 844 and 1280 x 800: all of it fits, and nothing scrolls.
- Also tried by script: 6,000 damaged saves, blocked storage, reduced motion, pause and resume, the keys, and reloads in awkward moments.

## What is still weak or broken

- No person has played it. Whether the hold feels right under a real thumb, whether the hums and the waltz sound good, and whether people understand the first minute is unproven.
- Drawing takes about 8 to 12 ms a frame at phone size on a computer without graphics help, and 30 to 60 ms at 1920 x 1080. The game lowers its own sharpness when it is slow. Arriving in a quarter paints its houses once, which can stop the picture for a moment.
- Skilled players are not faster to the ending than average ones; they get richer.
- Low Water and the rivals are easy to miss. Neither is needed for the ending.
- A reload drops the jar being filled and a price being set. A jar waiting for a place on a full shelf is kept.
- On a small phone a notice covers the row of stops for a few seconds while somebody is speaking. Taps go through it.

## What must not change

- `lastUp` puts the woman in gray in Bakers' Bend as soon as the seventh thread is tied. `m.wait` holds the jar that has no place yet.
- No stroke up or down does anything, and nothing scrolls. A touch that turns out to be one takes back what it began (`moved`, `lost`, `psOff`). Lists are cut into pages (`pages`).
- The save key, `v: 1`, and the ids of smells, regulars, rivals, rooms and the order of quarters and ornaments: saves refer to them.
- `fin` is set only by filling the last jar. `finSeen` is set by the last card; until then the ending plays at the next opening.
- A regular's wish is only shown when everything it needs can be had in open quarters (`wishOf`). Without that the town can lock.
- A gift comes after every nine hearts and a golden jar at the latest after about fourteen catches (`gift`, `newCatch`).
- No real money, daily streaks, goals that count time, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

### Layout of the script, in order
1. **Rules**, from `/* SIM */` to `/* END SIM */`: the tables (`S` smells, `Q` quarters, `REG` regulars, `RIV`, `FEST`, `ROOM`), then `fresh(seed)`, `planDay`, `sail`, `newCatch` and `stepCatch` (1/60 s), `offer`, `sell`, `blend`, `sleep`, `mend`. `m` is what is saved.
2. **Drawing**: ribbons, small pictures, bottles, people, houses (painted once for each quarter), the boat.
3. **Sound**: `wake`, `SND`, `hold` (the hum of a jar), `music`.
4. **The page**: `lay` (where everything goes), `hud`, moving, catching, dealing, rivals.
5. **Panels**: map, book, evening, the ending.
6. **The picture**, then **touch and keys**, then **the loop**: `tick(dt)`, `frame(now)`, `pause`, `resume`.

### Saving
- `smells-by-appointment-1`, with `v: 1`. The sound choice (`mute`) is inside it. Saved after every catch, sale, purchase and move, when hidden and on page close. Works with storage blocked.

### Swiping to another game
- In `own.js` use `still:()=>true`: a swipe up or down anywhere, at any time, may change games. Checked with real touches in a copy of the feed.

### What must stop when the game is put away
- `pause()` saves, lets go of whatever is held, stops the frame loop and suspends the sound. `resume()` starts both again. Both may be called twice safely, and run by themselves when the page is hidden or shown.
- Listeners on `window`: keydown, keyup, blur, resize, pagehide. On `document`: visibilitychange. On the reduced-motion query: change. The rest sit on the game's own elements.
- A few short timers only show a notice.

### Sound on and off in code
- `muted` is the one flag. `mute()` turns it over, updates the button and saves. For a temporary silence use `pause()`.

### Assumes the full window
- `size()` reads `innerWidth` and `innerHeight`, and the phone edges from the element `#probe`. Styles target `html, body` and plain ids (`c`, `ui`, `top`, `day`, `panel` and others).
