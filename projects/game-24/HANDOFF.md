READY

Where it stands: finished, played to its ending by bots, and live in the app. Made bigger on 1 Jan 2027 (below).

## What came in on 1 Jan 2027

- **Trolley rides** (`ride` in `PLAN`, `t:'cart'`, `R.ride`, `tip`): whoever touches it, all climb in. Twice as fast, nobody can be lost (`lose`), towers, tins and leftovers go over. It ends where the stretch ends, or before the last wall or a big one. In the fights from the bakery on it comes as the move `cart` and rams (`RAM`): 13% of what the big one has.
- **Signs that swap** (`flip`, `fl`, `op2`, `n2`, `FLIP`): the pair changes places every 0.95 s and stays as it is from 5.5 steps before the crowd (`fl:2`), further out when the run is faster, so there is always the same time to react. After a trolley ride the next things stand at least 20 steps away.
- **Lost peas** (`t:'lost'`, `LOST`, `D.found`): one in every run, in front of the lesser sign of a pair where there is one. Gone from the run once found.
- **The camp** (`CAMP`, `CAMPAT`, `CAMPART`, `D.home`): all peas ever brought home. Older saves get a guess from their stars (`mend`).
- **Stars as you go** (`goal`): the badge shows what the crowd would get now, the card says how many the next star takes.
- **Aisles of their own** (`PROP`: two that stand, one that hangs, one on the floor, one in the air) and a tune each (`MELS`, `LEAD`, `PACE`).
- **What they say** before a run that is new (`SAYS`).
- **Offers** before each stocktake shelf (`DEAL`, `dealsFor`, the card `deal`, `D.deal`).
- The result card shows one thing in full and the rest small when there are three or more, so it is never shrunk.

Measured with one made-up player (rules in Node, 12 seconds counted between runs), old against new: the ending after 51 and 53 runs against 50 and 51, 49 and 50 minutes against 48 and 49. A few runs were made lighter or heavier for what came in (`HEAVY`).

# Peas at Large (game-24)

## Run it and test it

- Open `projects/game-24/game/index.html`. Nothing to install.
- Quick check: `node projects/game-24/test/check.mjs` (also stacks all 42 runs and 39 stocktake shelves with the rules alone). In the app: `node tests/feed.mjs peas-at-large-ride`, and `runs`, `lost`, `flip`, `ram`, `camp`, `offers`, `old`, `pick`.
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle of a run, the sound button.

## Who has looked at it

The builder, with bots and pictures, and two rounds of outside reviewers (play, look, code). Round one: 21 points, 20 led to a change. Round two: 6 smaller points, 4 led to a change. Not changed: a swipe up in the middle of a run freezes it, on purpose (a report that it steers on an iPhone came from a tool that swipes with a mouse there). A report that the first tap on Next is ignored did not come back in 9 tries with the same touches. No person and no real phone yet, and nobody has heard the sound.

- Rules in Node, whole careers from a new save, with 11 seconds counted between runs: average players reach the ending after 48 and 49 minutes with 9 and 12 lost runs, a skilled one after 46 minutes with 8 lost, a careless one after 54 minutes with 17 lost. The longest wait between rewards was 4 to 7 minutes.
- These bots read every number at once and never get lost in a menu, so people will need longer and lose more.
- One run at a time, with what a usual player would have bought: good steering brings the crowd home in 95 of 100 runs, average steering in 79, careless in 74, and random steering in 26 (42 runs each; runs 2, 3, 4 and 6 were made a little heavier after that).
- A browser bot played the real page from a new save to the ending with pointer events made in the page and the clock sped up, with reloads at awkward moments. At 390 x 844: about 55 minutes of play, 46 runs, 28 reloads, then four stocktake shelves. At 1280 x 800: about 56 minutes, 44 runs, 56 reloads, then two shelves. At 360 x 640: 46 runs to the ending and four shelves. No page errors. After the first review it was played again: to the ending and four shelves at 390 x 844 (47 minutes, 18 reloads) and to run 33 at 1280 x 800 (41 reloads), without errors. This very build: to the ending and four shelves at 390 x 844 (48 runs, 43 minutes), and the first 20 runs at 1920 x 1080, without errors.
- Real browser touches: a stroke up before the first run starts nothing; in the middle of a run it freezes everything; a long hold with a drifting thumb goes on.
- In a throwaway copy of the real feed: a swipe up left at once from the middle of a run, from before a run, from every panel, from the result and from the ending, with the crowd as it was.
- Seventeen saves (good, cut short, wrong kinds of values, a newer version, storage blocked, less movement asked for): the game started and played with each, and showed no broken words or numbers.
- Faked edges of 50 and 140 pixels, at 390 x 844 and 360 x 640, looked at in pictures.

## What is still weak

- Sound was written, never listened to. Smoothness on a real phone is unproven. Without graphics acceleration, 400 peas took 33 to 41 ms a frame.
- A reload loses the run in progress. The run starts again; nothing else is lost.
- On a real iPhone's browser nothing was tried at all; WebKit only by a reviewer.
- Two runs with the same number of peas can end very differently: a multiplying label late in a run is worth a lot.
- The crowd stops at 400. More peas than that turn into stickers, slowly.

## What must not change

- A pea never goes through the same label twice (`gz`), and at most one golden tin per run, or the printed odds stop being true.
- Escape does what the card's own button does. Closing a card in any other way leaves the player stuck.
- The save key and `v: 1`; the ids of helpers, toppings, upgrades and list items; the order of `PLAN`, of `LOST` and of `CAMP`, and the ids of offers. Saves refer to them.
- A label must do what it says to each pea (`cross`), so signs that swap must stand still before the first pea gets there.
- The offers belong to the shelf's number. If they could be drawn again, everybody would wait for the best one.
- The odds in the toppings panel are the ones in `open` (1 in 3, the third in a row always). Change text and numbers together.
- No up or down moves and no scrolling panels, or the feed can no longer be left from anywhere.
- No real money, streaks, timers, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, one script in one closed function. Nothing global.

**Script, in order:** rules (`newRun`, `step(R)` at 1/60 s, `stack` puts the shelves together from the words in `PLAN`, `R.ev` is the list of events the page empties) · art (`FOE`, `VEG`, `HUGE`, `wallArt`) · toppings · the picture (`scene`, `things`) · sound (`SND`, `music`) · save, events and input · the ending · panels · the loop.

**For the feed:** `save()`, `pause()`, `resume()`, `told()` gives one line on how it is going. Muted is the flag `mute`. The sound button is `#snd`. Panels are in `#sheet` (shown with the class `on`), the playfield is `#field`. The `own.js` that was tried:

```js
Page.own({save,button:'#snd',muted:()=>mute,still:()=>true,back:()=>{if(mode==='run')held=true},rest:()=>panel?100:0,tell:told});
```

with `"uses": ["save","mute","mode","held","panel","told"]`.

**Swipes:** it is safe with `still:()=>true`. In the first 250 ms of a touch the game lets go by itself after 8 pixels up or down; later it relies on `pointercancel`. Both freeze the run until the next touch (`freeze()`).

**Saving:** `localStorage` key `peas-at-large-1`, one object with `v: 1`, sound choice included. Saved after every run and purchase, when hidden and on page close.

**What must stop:** `pause()` saves, freezes the run, cancels the one `requestAnimationFrame` and suspends the audio context `AC`. Harmless `setTimeout`s of about a second show the result and play the stars. Listeners on `window`: resize, pointerdown, pointermove, pointerup, pointercancel, keydown, keyup, blur, click, pagehide; on `document`: visibilitychange.

**Assumes the window:** `size()` reads `innerWidth` and `innerHeight`, and the edges from `#probe`. Left and right arrows, A, D, space, enter and Escape are taken while the game is in front.
