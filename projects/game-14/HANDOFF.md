NOT READY

Where it stands on 31 December 2026: finished by its builder and tested to its ending. Left to do: an outside review and its fixes. Gemini has been sent nothing yet.

# The Odd Sock Cup (game-14)

## Run it and test it

- Open `projects/game-14/game/index.html`. Nothing to install.
- Quick check: `node projects/game-14/test/check.mjs` (also plays three matches and a training game with the rules alone).
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle of a match, the sound button.

## Who has looked at it

Only the builder, with bots and pictures. No reviewer, no person and no real phone yet, and nobody has heard the sound.

- Rules in Node, 5 seasons for each kind of player, with 16 seconds counted between matches. Average player: ending after 45 to 55 minutes, 0 to 3 lost matches. Skilled: 32 to 36 minutes, none lost. Careless: 84 to 107 minutes, 11 to 17 lost. These bots know where the sock will land and never get lost in a menu, so people will need longer.
- A browser bot played from a new save to the ending through the page's own pointer handlers (events made in the page, clock sped up), with reloads. The final build at 390 x 844: 79 minutes of play, 32 rounds, 11 lost, 8 reloads. An earlier build at 1280 x 800: 54 minutes, 9 reloads. An earlier build at 360 x 640: the whole second year. No page errors. The first run found a dead end after choosing a new creature; it is fixed.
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
- Rivals must keep showing their aim before they hit (`M.atk`, `poseOf`).
- No real money, streaks, timers, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, one script in one closed function. Nothing global.

**Script, in order:** rules (`newMatch`, `step(M, inp)` at 1/120 s, `option(M)` says what a tap would do now, `newDrill`; `M.ev` is the list of events the page empties) · drawing of gardens (`paint`) · creatures (`FOLK`, `creature`) · sound (`SND`, `music`) · saving (`mend`, `D`) · window and picture (`size`, `draw`) · a match on the screen (`events`, input, `run`) · panels, results, ending (`home`, `finish`, `story`) · the loop (`frame`, `tick`).

**For the feed:** `save()`, `pause()`, `resume()`, `setMute(true or false)`, `told()` gives one line on how it is going. Muted is the flag `mute`. The sound button is `#snd`. Panels are in `#sheet` (shown with the class `on`), the ending is `#story`, the playfield is `#field`.

**Saving:** `localStorage` key `odd-sock-cup-1`, one object with `v: 1`, sound choice included. Saved after every match, purchase and choice, when hidden and on page close.

**What must stop:** `pause()` saves, cancels the one `requestAnimationFrame` and suspends the audio context `AC`. One harmless `setTimeout` of 0.7 s shows a hint. Listeners on `window`: keydown, keyup, blur, pagehide, pageshow, resize, pointerdown; on `document`: visibilitychange, which calls `pause()` and `resume()` itself.

**Assumes the window:** `size()` reads `innerWidth` and `innerHeight`, and the edges from `#probe`. Arrow keys, WASD, space, E and Shift are taken while the game is in front.
