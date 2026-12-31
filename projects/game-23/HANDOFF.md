READY

Where it stands on 31 December 2026: finished, played to the ending by the builder's bots, reviewed twice from outside, and the findings dealt with.

# Higher, Mr. Flea (game-23)

Send a flea up the tallest tower in the world.

**How it plays:** tap as the light reaches the star and a mallet sends a flea up. Slide sideways to steer through hoops, kites and storms, tap at the top to flap the cape, then slide the net to catch what comes down.

**In it:** 9 skies with their own rules, 50 flea performers with 18 special gifts, 12 tricks, 22 things for the workshop, 8 for the pier, 40 dares, 8 big things in the way, 8 carved planks that tell a story, an ending, and six other piers after it.

## Run it and test it

- Open `projects/game-23/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-23/test/check.mjs`. It also plays 25 flights without a screen and checks that the box odds shown are the odds used.
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.
- `pictures/staged-1` to `staged-8` were set up on purpose, not met in play: first moment, Gull Country, The Dark Bit, the net, a gold performer, the first thing in the way, the last scene, a sky on a laptop.

## Who has looked at it

- The builder, the builder's bots, and three outside AI reviewers (Gemini) in one round: one played it, one looked at it, one read the code. They sent 21 findings, none of which stopped the game. All were followed up except three left as they are: `touch-action: none` (the feed moves on by itself, tried in a copy of it), the 20 m sign cut by the top edge, and a target that covers part of a height sign while it moves. The outside player got to 58 m, so the later skies have only been played by bots.
- A second Gemini round got no answer within 90 minutes, so two Claude Opus reviewers checked the fixes instead: one read the code, one clicked through the game at 390 x 844, 360 x 640, 1280 x 800, 1440 x 700 and 1920 x 1080. They confirmed the fixes and found 13 more things, the worst a washing line that could hold a flea up for good. That one and the other real ones are fixed; nobody outside has seen the version after those fixes.
- On a computer the picture fills the window. The flea flies in a lane in the middle, now marked with pennants, because the rules use the same 400 units everywhere. Buttons, cards and lists grow with a big window (from 1280x800 up), and short lists get a short board. Notices wait until the last scene is over.
- After those fixes the bots played the page to the top again at all three sizes, with 40 to 45 reloads, and to the end of the last scene at 1280 x 800. No errors.
- A bot played the page itself through its touch handling and its buttons, on a sped-up clock, from a new save: 390 x 844, average player, ending seen after 35 minutes without a reload; with about 40 reloads on purpose it reached the top after 18 minutes at 390 x 844, 38 minutes to the end of the last scene at 1280 x 800 (skilled; the reloads kept restarting that scene), and reached the last scene after 63 minutes at 360 x 640 with pretend phone edges (careless). No page errors and nothing lost at a reload. The bot does not see: it knows where things are.
- Bots on the rules alone, five games each: average 24 to 31 minutes to the ending, skilled 18 to 24, careless 54 to 65. All reached it. The longest wait between rewards was 5 minutes for average, 4 for skilled, 9 for careless. That was measured before the tube was made to grow a little faster, which only helps slow players. Bots do not stop to read, so people will be slower.
- Real touches in a copy of the feed, at 390 x 844 and (tower list, ending, held thumb) at 360 x 640: a swipe up and a swipe down both left the game from the pier, a flight, a flight with a thumb held for half a second, the net, a matchbox, a card, every list and the last scene. Nothing changed in the game and nothing stayed held.
- Also tried by script: 500 randomly damaged saves, blocked storage, reduced motion, pause and resume in a flight, steering with one thumb and flapping with the other, and closing the page in the middle of a flight.
- Lists, cards and skies were looked at in pictures at 360 x 640 and 390 x 844 with pretend phone edges (50 above, 140 below), 390 x 844 and 1280 x 800.

Nobody has played it on a real phone or listened to its sound. Please do both before it goes live.

## What is still weak or broken

- No person has played it. Whether the strike, the steering and the flap feel right under a real thumb is unproven.
- The luck of a matchbox matters early on: two players can have quite different rings after ten minutes.
- Careless players spend long in the middle skies. The tube grows after every flight there, so they always get through in the end.
- Tickets pile up near the end for players who do not buy the pier.
- Speed was only measured on a computer: the script takes under 1 ms for most frames there and 9 ms for the first one. How long a phone takes to paint them is not known.
- On a tour the skies come in the same order as on the tower, only without the tube.
- A flight is dropped when the page is closed in the middle of it. Its matchboxes and tickets are kept, but not its height, its dares, or the show's pay.

## What must not change

- No stroke up or down does anything, and nothing scrolls up or down. In the first quarter of a second a touch that turns out to be one is let go at once; after that `pointercancel` counts as the finger taken away (`move`, `cancel`). A strike begun by such a touch is taken back. Lists are cut into pages.
- The save key, `v: 1`, and the ids of fleas, tricks, gear, pier things, dares and tours: saves refer to them.
- `fin` is set on reaching the top. `finSeen` is set when the last scene reaches its last card; until then the scene plays at the next opening.
- The odds under a matchbox come from `oddsOf`, which the draw uses too. Gold comes in the eighth box at the latest. Keep both true.
- Gold in the picture is only for rare things.
- No blood, pain, weapons or begging. No real money, daily streaks, goals that count time, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

### Layout of the script, in order
1. **Rules**, from `/* SIM` to `/* END SIM */`: `SKIES`, `GATES`, `FLEAS`, `TRICKS`, `GEAR`, `DECO`, `DARES`, `PLANKS`, `TOURS`, then `fresh`, `mods`, `newGame(save, seed)`, `strike`, `flap`, `step(s)` for 1/60 s. `s.m` is what is saved. `s.ev` is the list of events the page turns into effects, and it must be emptied. Heights are in units, 36 to a metre.
2. **Drawing**: fleas, hats, props, the pier, the skies. Pictures are made once and kept in `SPR`.
3. **Sound**: `wake`, `snd`, `music`.
4. **The page**: `mend` (repairs a loaded save), `save`, `size`, effects, `events`, pointer and keys.
5. **Lists and cards**: the ring, workshop, dares, tower, planks.
6. **The loop**: `draw`, the last scene, `tick(dt)`, `frame(now)`, `pause`, `resume`.

### Saving
- `higher-mr-flea-save-1`, with `v: 1`. The sound choice (`mute`) is inside it. Saved after each flight, each box, on closing a list, when hidden and on page close. Works with storage blocked.

### Swiping to another game
- In `own.js` use `still:()=>true`: a swipe up or down anywhere, at any time, may change games. `tell()` gives one line on how it is going. The sound button is `#snd`.

### What must stop when the game is put away
- `pause()` saves, lets go of the finger, stops the frame loop and suspends the sound. `resume()` starts both again and may be called twice safely. A flight that was put away waits for a touch before it goes on. Both run by themselves when the page is hidden or shown.
- Listeners on `window`: keydown, keyup, click, resize, blur, pagehide. On `document`: visibilitychange. On the reduced-motion query: change. The rest sit on the game's own elements.
- Short timers only add or take away a notice or a spark.

### Sound on and off in code
- `muted` is the one flag. `mute()` turns it over, updates the button and saves. For a temporary silence use `pause()`.

### Assumes the full window
- `size()` reads `innerWidth` and `innerHeight`, and the phone edges from the element `#probe`. Styles target `html, body` and plain ids (`c`, `p`, `ui`, `bar`, `sheet`, `card` and others).
- The lowest 46 pixels are kept free of anything to press.
