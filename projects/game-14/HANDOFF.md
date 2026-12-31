READY

Where it stands on 31 December 2026: finished, and tested to its ending. Gemini's first review (one who played, one who read the code, one who looked) had 15 findings. The second found the fixes good and had 5 more, all small or medium. The real ones are fixed too.

# The Odd Sock Cup (game-14)

## Run it and test it

- Open `projects/game-14/game/index.html`. Nothing to install.
- Quick check: `node projects/game-14/test/check.mjs` (also plays three matches and a training game with the rules alone).
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle of a match, the sound button.

## Who has looked at it

The builder, with bots and pictures, and three Gemini reviewers in rounds 1 and 2. No person on a real phone yet, and nobody has heard the sound.

- From round 1, fixed: a late, low touch wasted the special; the special was announced in the first match, where it has no button; First point was not given for a point in a lost match; the year-two trick was missing on the card of a replayed match; Escape did not close the rest panel; creatures were cut off at the edges of a phone; hints lay over the ring; hard to read numbers on the path; a cramped tea towel; a plain sock find; panel edges cut off on a phone. The touch-only wording and stale tutorial lines went with the drawn hand.
- From round 2, fixed: panels left half a page empty and hid the socks and the team on the next page; choosing a creature on the second page showed nothing; the drawn hand was cut off by the row of buttons; a speech bubble ran off the edge. Not a fault: buttons on a hidden page cannot be reached with the Tab key (tried at three sizes). These last fixes were checked by the builder only, not by a third round.
- Training rounds now end at 100 points. A perfect player could go on for ever before.
- Not changed: the sun behind the card on a laptop, and a yellow word over a lit window at night. Both are small.

- Rules in Node, 5 seasons for each kind of player, with 16 seconds counted between matches. Average player: ending after 45 to 55 minutes, 0 to 3 lost matches. Skilled: 32 to 36 minutes, none lost. Careless: 84 to 107 minutes, 11 to 17 lost. These bots know where the sock will land and never get lost in a menu, so people will need longer.
- A browser bot played from a new save to the ending through the page's own pointer handlers (events made in the page, clock sped up), with reloads. The final build at 390 x 844: 79 minutes of play, 32 rounds, 11 lost, 8 reloads. An earlier build at 1280 x 800: 54 minutes, 9 reloads. An earlier build at 360 x 640: the whole second year. No page errors. The first run found a dead end after choosing a new creature; it is fixed.
- After the swipe change, three browser bots played from a new save to the ending, with reloads: at 390 x 844, 360 x 640 and 1280 x 800. No page errors. A finger that has rested 250 ms is only taken away by the feed itself, so a drifting thumb does not break a hold (tried with the feed of commit 6589769). Real touches: strokes up and down on every screen, in a match and on the special button changed nothing, and every panel page was checked for cut-off content.
- In a throwaway copy of the real feed, its own tests for a game passed (phone, small, fold, life, two wanders), and a swipe up from seven moments of the first match and from the rest panel left at once, with the score kept.
- One match was played in real time with real browser touches, flicks included.
- Damaged and old saves, blocked storage, reduced motion, and faked edges of 50 and 140 pixels were tried.

## What is still weak

- Sound was written, never listened to. Smoothness on a real phone is unproven.
- A reload loses the match in progress. The game starts that match again.
- The bots win the first eight matches almost without losing a point. If people do too, raise `D` in the first rows of `FOES`.
- Creatures are not equal: with no stars an average bot wins 63 to 100 percent of four middle matches, fewest with the mouse and ladybug, most with the toad and spider.
- A lost run of matches can mean 11 minutes or more between wins (the longest wait in that last run). Lost matches still pay buttons and practice.
- The Duchess is the longest match, 3 to 6 minutes.
- Wide screens show the same court in the middle, with more garden at the sides.

## What must not change

- The save key and `v: 1`; the ids of creatures, socks, pegs, patches, plans and training games; the order of `FOES` and `GARDENS`. Saves refer to them.
- `fly()` must stay the only thing that moves a live sock: `plan()` uses it to place the mark.
- The odds text reads `odds()`, the same numbers `rummage()` uses.
- No up or down moves and no scrolling panels, or the feed can no longer be left from anywhere.
- Rivals must keep showing their aim before they hit (`M.atk`, `poseOf`).
- No real money, streaks, timers, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, one script in one closed function. Nothing global.

**Script, in order:** rules (`newMatch`, `step(M, inp)` at 1/120 s, `option(M)` says what a tap would do now, `newDrill`; `M.ev` is the list of events the page empties) · drawing of gardens (`paint`) · creatures (`FOLK`, `creature`) · sound (`SND`, `music`) · saving (`mend`, `D`) · window and picture (`size`, `draw`) · a match on the screen (`events`, input, `run`) · panels, results, ending (`home`, `finish`, `story`) · the loop (`frame`, `tick`).

**For the feed:** `save()`, `pause()`, `resume()`, `setMute(true or false)`, `told()` gives one line on how it is going. Muted is the flag `mute`. The sound button is `#snd`. Panels are in `#sheet` (shown with the class `on`), the ending is `#story`, the playfield is `#field`.

**Swipes:** use `still:()=>true` in `own.js`: a flick up or down anywhere then changes games at any moment. `takeBack()` undoes a touch that turns out to be a stroke, or that the feed takes away (`pointercancel`). One limit: a finger that is already dragging sideways has to lift before it can swipe away. The `own.js` that was tried:

```js
Page.own({save,button:'#snd',muted:()=>mute,still:()=>true,rest:()=>panel?100:0,tell:told});
```

with `"uses": ["save","mute","panel","told"]`. With `data-feed` on the page the game leaves its title out.

**Saving:** `localStorage` key `odd-sock-cup-1`, one object with `v: 1`, sound choice included. Saved after every match, purchase and choice, when hidden and on page close.

**What must stop:** `pause()` saves, cancels the one `requestAnimationFrame` and suspends the audio context `AC`. One harmless `setTimeout` of 0.7 s shows a hint. Listeners on `window`: keydown, keyup, blur, pagehide, pageshow, resize, click, pointerdown, pointermove, pointerup, pointercancel; on `document`: visibilitychange, which calls `pause()` and `resume()` itself.

**Assumes the window:** `size()` reads `innerWidth` and `innerHeight`, and the edges from `#probe`. Left and right arrows, A, D, space, enter, E and Shift are taken while the game is in front.
