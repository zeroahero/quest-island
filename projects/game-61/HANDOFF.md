READY

# Somebody Told Somebody (game-61)

A mill in the cellar that makes news of gossip.

**How it plays:** tap an empty place, choose one of three machines, and every scrap of gossip grows as it passes. Fill the three columns of the front page. A tale that grows too tall bursts, some catch fire, and each machine only works so often. The round switch sends gossip through again. Tap a machine and then a place to change the order. Tap a piece of gossip and it grows wings: it flies over the next machine, unchanged, and keeps that machine for later. Tap again and it walks. Now and then a bird brings a parcel; tap it. Keys: 1 to 9, Space for the switch, F for faster, W for wings, B for the bird, M for sound, Esc.

**In it:** 30 machines, 7 kinds of gossip, 32 papers with a dare in each, 24 things to gossip about, 14 things that can happen in town, an ending, then new cellars and a free mill.

**Since 1 January 2027:**

- **Seasons.** Each kind of gossip has its own paper, sky, hills and weather (`LOOK`, `season`).
- **Something to do while it runs.** Wings (`wing`, `S.wings`), and a bird every 20 to 30 seconds (`gifts`, `gift`, `sendBird`): ink for the next place, oil (a machine works once more), a golden scrap, or twice the people for everything on the belt. Letting it go costs nothing.
- **Rewards that stay.** Each finished paper paints a part of the town. Each star is a pennant. Twelve deeds put twelve things in the town (`LAND`, `wins`). A machine is painted after helping fill 5, 18 and 45 columns (`PAINT`); gold also works once more.
- **The Bugle.** In six papers another newspaper fills its own page (`E.race`). Losing takes nothing.
- **Odd days** (`tw`): low or high ceiling, gold scraps, a draft, a rush. In seven papers and in the cellars, which now come in three shapes.
- The strip under the press says what is odd today, then what to try, until there is news.

## Run it and test it

- Open `projects/game-61/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-61/test/check.mjs`
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Three outside reviewers (Gemini) on 31 December 2026: one read the whole script, one looked at pictures, one played. They sent 24 findings. The real ones are fixed: machines said never to tire did tire, the Umbrellas' eight stops were fewer, the Tea Table could count a round trip that never happened, some dares could not be met where they stood, the return pipe was cut off, boxes and numbers covered each other, and the book, cards and buttons were small in a large window. One was turned down: it feared a swipe could not leave the game, and real touches in the feed show it can. One small wish was left: reaching the board with the Tab key.
- What they did not reach: the player stopped at paper 3, and the picture reviewer did not see 360 x 640 or the later papers in play. They have not looked at the fixed version.
- The checks below in this list were run again on the fixed version.
- A bot that taps the real page, with at least 0.3 seconds of game between taps, played all 32 papers in six stretches (390 x 844, 1280 x 800, 1920 x 1080, and 360 x 640 with 50 points taken at the top and 140 at the bottom), with 16 reloads. The ending was reached. No page errors. The stretches began from staged saves, so no single sitting went from the first paper to the last.
- Every kind of screen was looked at in pictures at 1280 x 800, 1920 x 1080, 390 x 844 and 360 x 640. The game fills the window at each.
- Every dare was met by a search over mills, so none is impossible.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game as the first touch, with the three cards open, while the mill ran, in the middle of a long hold, and from the book, the front page, the last paper, the ending and the free mill. Coming back, everything was as it was.
- Checked too: damaged saves, blocked storage, seven window sizes from 320 x 568 to 2560 x 1080, replaying an old paper and returning, a sideways slide on the switch.

- The version of 1 January 2027 was reviewed once more, in two rounds, and what was found is fixed. The feed's own tests for it are in `games/somebody-told-somebody/test.mjs` on `main`. The times below are from before it; a bot took about as long on both.

## How long it is

Six whole games by each kind of simulated player, with 12 seconds counted between papers:

| Player | Time to the ending | Longest single paper |
| --- | --- | --- |
| Careful | 37 to 45 minutes | 3.4 minutes |
| Average | 36 to 46 minutes | 4.0 minutes |
| Random picks | 74 to 91 minutes | 14.7 minutes |

The simulated players can work out what a mill will do, so real people may take longer.

Order matters (measured before the review fixes): the same machines shuffled keep 5 to 46 in 100 of the result, over eight papers. In those papers 4 to 22 of 24 searches ended in a different mill that was good enough.

## What is still weak or broken

- On a busy belt, rumours overlap one another.
- The Bugle may be too easy: a simulated player beat it almost every time. Slow players were not measured.
- Never tried on a real phone or by ear. Smoothness on a phone is unproven.
- At 360 x 640 inside the feed the machines are small, about 50 points wide.
- Careful and average players take about the same time.
- Purely random picks can still leave a paper unfinished after 15 minutes: 1 in 775.
- A reload drops the gossip on the belt. The mill, the ink and the columns are kept.

## What must not change

- `B.old`: the cellar somebody was in when this version came keeps its old rules and shape.
- The save key, `v: 1`, the ids of machines and things, and the order of papers and of `DID`: saves refer to them.
- No up or down input and no scrolling. Only taps, and a sideways slide on the switch.
- A story that burns or bursts leaves its ink, and a fire machine is never offered for an empty mill. Without both, a first machine that starts fires was a dead end.
- The first-time hints are a drawn hand, never sentences.
- Every effect in `MACH` is what its card says. Change `s`, `d` and `f` together.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function. It came through `games/bring.mjs` in a trial, untouched by hand.

- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>view?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `view` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance. `begin(E, pool, keep, seed)` makes a mill, `step(S, dt)` moves it on, `visit` is one rumour in one machine, `S.ev` is the list of events and must be emptied. `EDS` holds the 32 papers.
2. **Drawing**: `ICON` (24 things), `TOP` (30 machines), `person`, `drawRumour`.
3. **Sound**: `wake`, `tone`, `noise`, `SND`.
4. **State, size, the still picture (`bake`), the town (`drawTown`), the frame (`draw`), events, moves, touch, cards, ending, the hand (`teach`), the loop.**

`B` is what is saved, `S` the mill at hand.

## Saving

`somebody-told-1` in `localStorage`, always in try/catch, with `v: 1`. New fields, all with a default: `mk` (columns each machine helped fill), `won`, `first` (beat the Bugle), `top` (biggest story by paper), `kin`, `signs`, `birds`, `flew`, `old`. The sound setting is `B.mute`.

## Putting it away and bringing it back

- `pause()` saves, stops the loop, the timers and the sound. `resume()` starts the loop; the mill waits for a touch.
- Listeners outside the game's own elements: keydown, pagehide and resize on `window`, visibilitychange on `document`, change on the reduced-motion query.
