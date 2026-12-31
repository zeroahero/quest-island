READY

# Cork and Key (game-17)

Toy duels in the attic at night.

**How it plays:** tap the floor and your wind-up toy runs there; stand still and it aims and shoots. Tap a rival to go after them. A finger that stays down keeps the shot until it lifts, so the spring fills and the shot is stronger. The round button works the trick you carry.

**In it:** 14 rivals and pairs, 5 big toys, 12 places, 27 things to carry with 18 changes to fit, 24 dares, 16 hats and 15 paints, duels of two against two, an ending and a night ladder after it.

## Run it and test it

- Open `projects/game-17/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-17/test/check.mjs`. It also plays every rival and ten rungs of the ladder by the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## A swipe up always leaves

The owner's rule: a swipe up must leave at once, whatever is going on. So nothing is dragged and nothing scrolls.

- Say `still:()=>true` in `own.js`. A real finger was then swiped up in a copy of the real feed, from the first duel, in the middle of a run, from the trick button, the spring bar, the pause card, the shelves, a duel card, the kit and its second page, and the ending, also while winding. It left at once each time, with no errors. The feed's own tests for phone, small phone, life and both wanders passed too.
- `pointercancel` takes back the run that touch began (`letGo`). Winding in the ending keeps what was wound.
- Long menus turn pages (`turnTo`, `PG`): arrows, or a finger sideways.

## Measured, with bots that can only tap

| Player | Minutes to the ending | Duels | Longest wait for something new |
| --- | --- | --- | --- |
| Careless | 28 to 49 | 24 to 37 | about 5 minutes |
| Average | 27 to 42 | 20 to 28 | about 4 minutes |
| Skilled | 27 to 43 | 20 to 29 | about 6 minutes |

14 climbs each, with 14 to 26 seconds added per duel for the cards. Reading and choosing take a person longer.
Against Mirror Mo with the first kit, careless players win about 1 duel in 20, average ones about half and skilled ones 8 in 10. Early rivals fall to everybody.

## Who has looked at it

- The builder's bots, and Gemini. After the round 1 fixes one played through real pointer events from a new save to the ending and on to rung 7 of the ladder, at 390 x 844 (40 duels, 24 won, 29 reloads at awkward moments) and at 1280 x 800 (41 duels, 24 won, 28 reloads). No page errors and nothing lost. The three small fixes of round 2 came after that.
- At 360 x 640 the same bot also reached the ending: 47 duels, 24 won, 27 reloads, no page errors, nothing lost.
- Gemini, round 1: three reviewers, 23 findings, about 18 different ones. The main ones: the first duel was won without touching it, and standing still beat the first rivals; no spring bar on a laptop; hats never came off; the trick button fired when a swipe up began on it. All real ones are fixed. One was not: WASD already worked. Round 2: the same reviewers found the fixes good and three small things left, all fixed since: the clock ran before the first touch, a hop did not end the standing-still warning, and one kit page was cut off by a few pixels. Those last three were checked by the builder's own tests, not by a third round.
- A thumb that has rested a quarter of a second may drift without breaking the hold. A quick flick still leaves at once.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak

- Never tried on a real phone or by ear.
- A reload loses the duel in progress, never anything won before it.
- Mirror Mo is the hardest for careless players. Every loss after the first lends 15 more tin, up to 75.
- Standing still still wins some duels where a partner fights along, and often against Jack, Duchess Doily and Miss Moth. A toy that has not moved for 4.5 seconds (`T.SIT`) is aimed at better and hit harder (`T.DUCK`), with a red ring as the warning.
- The pea tube, the scatter and the rubber band ask for different distances, and the game leaves players to find that out.

## What must not change

- The save key `cork-and-key-1`, `v: 1`, and the ids of rivals, gear, hats, paints and dares: saves refer to them.
- The odds shown are read from `BOX`, the same numbers that are used.
- No written lessons at the start, no dragging, no scrolling.
- No real money, daily streaks, goals that count time played, loss for staying away, or faked near misses.

## Notes for moving it into the app

- One HTML file: styles, markup, then one script inside a single function. No libraries, images or network.
- Layout: rules (`/* SIM` to `/* END SIM */`), drawing, the big picture (`drawDuel`, `drawHud`), then saves, input, screens, ending and loop.
- `save()`, `pause()` and `resume()` are at the top level of that function. `pause()` stops the loop and the sound and puts a duel on its pause card. `resume()` starts them again.
- Muted: the flag `mute`, kept in the same save. `setMute(true or false)` changes it. The button is `#snd`.
- What is going on: `scr` is `duel`, `hub` or `fin`; `panel` is the name of the open card or null; `M` is the duel; `m` is everything saved. `Object.keys(m.beat).length` of `RIV.length` are beaten. `m.end` is 1 when the ending is owed, 2 when it has been seen.
- `own.json` could use `"uses": ["save","mute","m","scr","panel","M","RIV","RI"]`, and `own.js`:

```js
Page.own({
 save,
 button:'#snd',
 muted:()=>mute,
 still:()=>true,
 rest:()=>panel&&panel!=='Result'?90:0,
 tell:()=>`${Object.keys(m.beat).length} of ${RIV.length} rivals beaten, ${m.st.wins} duels won.`
});
```
