READY

# The Dough Started It (game-65)

Read one opponent, and answer with the right thing. Complete from the first touch to the ending. Reviewed twice by Gemini (once by reading the code and pictures, once by three reviewers who also played it). What was real is fixed; see below.

**How it plays:** tap left or right to punch on that side. Hold: mitts up, and a heavy blow gathers; let go to throw it. Slide sideways: lean that way. Keys: left and right arrows (A and D) lean, Z and X (F and J) punch, Space (hold and let go) guards and hits heavy, M sound, Esc stands still.

**In it:** 24 opponents in 7 places with a rule each, 8 pairs of mitts, 12 habits (two at a time, later four), one gift to choose after each win until the cupboard is empty, an ending, and after it nights made new with two twists each.

**Added in the second version, January 2027:**

- **Kneading.** With the dough open, each change of hands counts for more (`f.kn`), and a heavy blow folds it all in: `n * n / 2`. From 6 on it is "folded", with its own sound and picture. Taught by a drawn hand in the second bout, and again in the next one if it was not taken up (`unwait`).
- **Special blows** (`RECIPE`): eight, learned on the way. A full flame turns the next heavy blow into the chosen one. In the third bout one is lent, to try (`S.lend`).
- **Small loaves buy things** (`TRACK`): ten steps from 6 to 125 loaves. Loaves come from marks, day-old rematches, trays of buns and the longest night shift, 132 in all.
- **Trays of buns** (`batch`) between places. A tray holds a fixed number of points; the three marks are at `TRAY`. A full tray starts the next bout with the flame full (`B.warm`).
- **Day-old rematches** from the shelf: harder, a golden loaf each.
- **The night shift** (`B.run`), after four breads: quick bouts with one strength, 21 toppings that pile up, six pairs that do more together (`PAIR`), a nightcap on every fifth, the Sunrise Roll at twenty (`DAWN`), overtime after it. A bread left standing is kept as it was (`keep`). Nobody can wait forever: after 50 seconds the bread loses patience.

## Run it and test it

- Open `projects/game-65/game/index.html`. Nothing to install, nothing from the internet.
- `node projects/game-65/test/check.mjs` also plays all 24 with the rules alone.
- `node projects/game-65/test/rules.mjs` tries the faults that reviewers found, one by one.
- `node projects/game-65/test/bots.mjs 8` plays whole careers and night shifts with three kinds of simulated players.
- In the feed: `node tests/feed.mjs the-dough-started-it-old` (also `night`, `cards`, `leave`, `sunrise`).
- By hand: a fresh start at 390 x 844 and 1280 x 800, a reload in the middle, the sound button.

## What the reviews changed

- The first bout could stick for good after a lean that came a moment too early. The blow now comes again.
- Leans, winks and looks between blows showed the side of the blow before. What comes is now chosen half a second ahead, so they are true.
- While a bout waits to begin, or stands still, Drawer and Shelf are one tap away.
- With a mouse or keys, the drawn hand has the key beside it.
- The bout's bars, hand and tilt are gone while a card is open, and the picture behind is dimmed.
- The lamp hangs behind the opponent, the red ring lies on top of the flour, dark breads have a light edge, names stand on a strip of paper.
- A swipe that starts on a waiting bout leaves it waiting. A held key is never forgotten, and nothing is thrown while the game stands still.
- No chime in a rattle, twists are named on later nights, Mother opens again after borrowing Cal Zone, no crust that can't be seen.
- Left as it was: the tallest breads reach the shelf on a low window, rings of the widest blows touch the edge of a phone, and blows land over your mitts.

## What was tested

- After those changes the bots played all 24, the ending and a night again, in overlapping parts at 390 x 844, 360 x 640, 1280 x 800 and 1920 x 1080, with 23 reloads: no page errors, nothing lost. The swipes in a copy of the feed were tried again, with the same result as below. The rest of this list is from the version before.

- A bot sending pointer events to the real page, with the clock sped up 20 times and cards pressed with real taps or clicks, was run in overlapping parts that together cover all 24 opponents, the ending and one night after it, at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom) and 1280 x 800. It was reloaded 29 times in all. No page errors, nothing saved was lost. No single run went from the first bout to the ending in one go. It waits at least 0.2 seconds of game time between lifting and the next touch.
- Real touches in a copy of the feed: a swipe up left the game as the first touch, from three places in play and out of a resting hold, and so did a swipe down (390 x 844 and 360 x 640); from five cards (360 x 640) and three moments of the ending (390 x 844). Coming back, everything stood as it was.
- **One case does not leave:** a finger already sliding sideways that then goes up without lifting. The feed gives such a finger to the game for good (`t.side` in `feed/swipe.js`). The game does nothing with the upward stroke. Lift and swipe works.
- The first 20 seconds with real touches at real speed, following only the drawn hand: punch, lean, open, heavy blow, all understood by the script. No person has tried it.
- Looked at in pictures at 360 x 640, 390 x 844, 1280 x 800, 1366 x 768 and 1920 x 1080: the scene reaches the edges and nothing important is cut off.
- Nobody has played it on a real phone or listened to its sound.

## How long it is

Whole games by each kind of simulated player, with 14 seconds counted between bouts:

| Player | Time to the ending, middle | Bouts lost on the way | Breads in a night shift, middle |
| --- | --- | --- | --- |
| Skilled | 34 minutes | none | 24 to 67 |
| Average | 38 minutes | fewer than 1 | 13 to 26 |
| Careless | 75 minutes | about 15 | 8 to 11 |

Real people will be slower than the bots, which see every blow exactly. Earlier numbers counted every first knockdown as a loss, because the bot could not get up; that is fixed.

## What is weak

- Never on a real phone, never by ear, no person yet.
- The average bot hardly ever loses in the story. `DMG` and `RAMP` (how much harder each place hits) are the numbers to change.
- A reload drops a story bout in progress, and says nothing about it. Night breads are kept.
- A reload while a card with a new blow or prize is open does not show that card again. What was won is kept.
- The names of rounds and the bars at the top are small on very large windows.

## What must not change

- The save key, `v: 1`, the order of `FOES`, and the ids of mitts and habits: saves refer to them.
- No up or down input, no scrolling. Long lists are pages.
- A finger that moves 8 points up or down in its first quarter of a second is let go of. `pointercancel` throws nothing and costs nothing; if it ends a hold, the bout stands still until the next touch.
- First-time moves are a drawn hand, never sentences, and the blow waits in the air until it is answered.
- The shine always comes just before a true blow and never before a pretended one.
- The dough isn't hurt. It gets baked, sits on the shelf and cheers.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function. It came through `games/bring.mjs` in a trial, untouched.

- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>page?48:0, back:()=>resume(), tell:told})`. Safe with `still`.
- `uses`: `save`, `setMute`, `B`, `page`, `told`, `resume`.
- Script, in order: **rules** (`/* SIM` to `/* END SIM */`: `bout`, `hold`, `letGo`, `lean`, `drop`, `step`, `settle`, `take`), **the print** (`body` draws any of them, `mitt`, `sprite`), **the place** (`layout`, `print`, `pose`, `foe`, `mitts`, `hud`, `teach`, `draw`), **sound**, **state, cards, ending, touch, loop**. `B` is saved, `cur` is the bout, `cur.ev` its events, which must be emptied.
- Saving: `dough-started-it-1` in `localStorage`, always in try/catch. Sound off is `B.mute`.
- `pause()` saves, stops the loop and suspends the sound. `resume()` starts it again. Both can be called twice.
- Listeners outside its own elements: pointermove, pointerup, pointercancel, keydown, keyup, blur, resize, pagehide on `window`, visibilitychange on `document`.
