READY

# The Empty Plinth (game-18)

Park statues brawl for the best spot.

**How it plays:** tap to strike (the statue rushes in by itself), flick sideways to dash or to smash a popped-up foe through the wall, hold to guard, drag sideways to run, one button for the special and one to turn giant. Keys: left and right, Space, K, L, I, U, Esc.

**In it:** 10 statues, 7 places that break, 15 kinds of foe, 6 bosses, 28 bouts, 24 carvings, 16 finds, 30 tricks, an ending at dawn, harder nights with 6 twists, and an endless lawn.

## Run it and test it

- Open `projects/game-18/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-18/test/check.mjs`
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, round 1, three reviewers: one read the code, one played it, one judged how it looks. They brought 24 findings, some of them twice. All but one were real and have been dealt with; the odd one asked for functions on `window`, which the feed does not need.
- Round 2 brought 4: three real and fixed, and one about `touch-action: none` that does not apply, because the feed follows the finger itself. The player found nothing more.
- Round 3 looked at the last fixes and brought none.
- The builder's bots played it past the ending at 390 x 844, 360 x 640 and 1280 x 800, with more than 150 reloads and no errors.
- The reviewers themselves only reached the first bouts.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## How hard it is

Forty whole nights, ten by each kind of simulated player, every one reached the ending:

| Player | Time to the ending | Bouts lost | Longest wait for a reward |
| --- | --- | --- | --- |
| Skilled | 28 to 32 minutes | 0 to 4 | 3 minutes |
| Average | 32 to 40 minutes | 2 to 12 | 3 minutes |
| Careless | 32 to 68 minutes | 2 to 38 | 7 minutes |
| Only ever taps | 30 to 64 minutes | 6 to 40 | 11 minutes |

From the second loss in a row on, each one gives the next try 16% more health and 8% harder hits, up to 20 steps. The game says so each time. Without the harder hits a player who only taps could lose to the last boss for ever.

## What is still weak or broken

- Never tried on a real phone or by ear.
- Somebody who only taps can need several tries at the last bosses.
- Clementine's nose can hang over a side wall for a moment when she is knocked into it.
- Leaving or reloading in the middle of a bout starts that bout again. Everything else is kept.
- On a screen as short as 560 points some panels do not fit. 360 x 640 with the app's own bars does.

## What must not change

- The save key, `v: 1`, the ids of statues, carvings, finds and tricks, and the order of the 28 bouts: saves refer to them.
- No up or down input and no scrolling, anywhere. Long panels are split into pages (`pages`, `flip`). Moving nearer or further away is worked out by the rules (`danger`, `lean`, `slant`).
- A finger that starts as an up or down swipe does nothing. Once it is guarding, a drift up or down does not end the guard: only the feed taking the finger away (`pointercancel`) does, and then the guard stays up for a moment so that nothing is lost (`held`).
- It opens in the fight. For somebody coming back it waits for the first touch (`S.wait`).
- The first-time hints are pictures of a finger or a key, never sentences (`show`, `hint`).
- The sound and pause buttons act on `click`, not on the finger coming down.
- Odds and percentages shown are the real ones. Change text and numbers together.
- It always says that the computer plays the others.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand, and passed the feed's own tests for it at phone, small phone and foldable size. Nothing of the trial is on `main`.
- `own.js` needs `still: () => true`, because no movement up or down belongs to the game: `Page.own({save, button: '#mute', muted, still: () => true, tell: () => …})`.
- In `own.json`, `uses` was `save`, `meta` and `NIGHT`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded random, steps of 1/60 s. `freshMeta` starts a save, `cfgOf(meta)` makes a bout's settings, `start(cfg)` begins it, `step(s)` moves it on, `settle(meta, s)` pays out, `take` picks a carving, `newNight` starts the next night, `mend` repairs a loaded save. `s.p.c` is what the player asks for; `s.ev` is the list of events, and it must be emptied. `HERO`, `FOE`, `PLACE`, `NIGHT`, `TWIST`, `PERK`, `TOP` and `TRICK` hold the content.
2. **Drawing the figures**: statues, foes and bosses, drawn in code and kept as pictures.
3. **The view**: camera, places, props, effects, words and bars.
4. **Sound**: `wake`, `tone`, `hiss`, `ring`, `SFX`, `music`.
5. **Touch and keys**: `down`, `move`, `up`, `keydown`, `hands`.
6. **Panels**: `sheet`, `pages`, `lobby`, `pending`, `over`, hints, the ending.
7. **Size, the loop, pause and start**: `size`, `fit`, `tick(dt)`, `frame`, `pause()`, `resume()`, `boot()`.

## Saving

`empty-plinth-1` in `localStorage`, always in try/catch, with `v: 1`. `save()` runs after each bout, choice and purchase, on `pause()` and when the page closes. The sound setting is `meta.mute`. A damaged save is repaired or starts afresh, and the game also works with storage blocked.

## Putting it away and bringing it back

- `pause()` saves, shows the pause panel if a bout is on, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm.
- `muted()` tells whether the sound is off and `setMute(true or false)` changes it.
- Listeners outside the game's own elements: keydown, keyup, resize, pagehide and blur on `window`, visibilitychange on `document`, change on the reduced-motion query.
