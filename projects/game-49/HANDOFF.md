READY

# Residents May Whoop (game-49)

Build the roller coaster while you ride it.

**How it plays:** tap one of the glowing next pieces (in the picture or in the tray); it lights up and the train rolls on. Give each rider the feelings they long for, in order. Keys: 1 to 3 for the pieces, 4 or H for the helper, Space to skip the lap, Esc for the garden, M for sound.

**In it:** 32 nights in 7 parts of a garden with their own rule, 22 pieces of track, 18 residents, a matron and two grandchildren, 12 helpers' tricks, 12 small rides to place on 9 plots, 7 cars, signs kept and ridden again, an ending, and open nights after it.

## Run it and test it

- Open `projects/game-49/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-49/test/check.mjs`. It also plays ten nights with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, through AI Studio, read the code and looked at pictures of `812b81c`: 18 findings, of which 10 were real, 5 partly and 3 wrong. The real ones are fixed, each tried again on the page. Left as they are: tracks that cross late at night, and the fog.
- Nobody has played it on a real phone or listened to its sound.
- A bot that touches the real page has played this version through the ending and on into the open nights: from night 14 at 390 x 844 with 40 reloads, and from night 26 at 1280 x 800 with 37. Before the review it also played from the first night at 390 x 844, and from night 21 at 360 x 640 (50 points taken at the top, 140 at the bottom). No page errors. It plays faster than a person can.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game at once from the opening, play, a train rolling back, the lap, a result, menus and the ending.
- Clicked through with a mouse, play, results, every garden page and the ending: 1280 x 800 and 2560 x 1080 on this version, and 1024 x 700, 1366 x 620 and 1440 x 900 just before the review. It fills the window, and no button was outside it or covered.

## How long it is

Thirty whole games by each kind of simulated player (ten more each after the review, with the same times). Every one reached the ending:

| Player | Time to the ending |
| --- | --- |
| Skilled | 39 to 50 minutes |
| Average | 37 to 44 minutes |
| Careless | 46 to 61 minutes |

Time is reckoned from the number of taps, not measured. Every won night gives something the first time up to night 23; after that new bulbs, cars and the story.

## What is still weak or broken

- Never tried on a real phone or by ear.
- Average and skilled players take about the same time; skill shows in the bulbs, not in the length.
- Drawing took 11 to 12 ms a frame at phone size without a graphics card, and about 48 ms at 1280 x 800 on a busy computer. It draws less sharply when frames are slow.
- Where a track crosses itself often, late at night, it is hard to follow which tube is which. The tray is the clearer place to choose then.
- The fog hides what a piece will feel like. That is its rule, but it may puzzle at first.

## What must not change

- The save key, `v: 1`, the ids of pieces, rides and people, and the order of the nights: saves refer to them. A night in progress is saved as its seed and the taps, so a change to the rules can change a night that was left half way.
- Taps only. No up or down input and no scrolling, anywhere.
- A press shows at once and counts when it is let go. A stroke up or down, or `pointercancel`, takes it back.
- Near an unfinished end time slows and never runs out.
- The colour of a promised piece is what it will really feel like, read from the same sum that moves the train.
- The old people are the boldest people in it, never the joke.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network. It came through `games/bring.mjs` in a trial, untouched by hand.

- `Page.own({save, button: '#snd', muted: () => !!M.mute, mute: () => setMute(!M.mute), still: () => true, back: () => { resting = true }, tell: told})`
- In `own.json`, `uses` is `save`, `M`, `setMute`, `resting`, `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No page access, seeded chance. `PIECE`, `ZONE`, `WHO`, `TRICK`, `RIDE`, `EVE` hold the content. `startEve` begins a night, `act(G, '0' to '2' or 'h')` is all a player can do, `settle` ends it, `mend` repairs a loaded save, `replay` rebuilds a night in progress.
2. **Glass tubes**: `tube`, `glass`, letters, signs for the feelings, faces.
3. **The wall and the light on it**: a small map of light, multiplied with the bricks; wet ground.
4. **Track and train**: `V` is what is being shown.
5. **Sound**, **play** (`begin`, `choose`, `ride`), **the picture** (`draw`), **cards and pages**, **touch and the loop**.

## Saving

`residents-may-whoop-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `M.mute`. A damaged save is repaired or starts afresh, and the game also works with storage blocked.

## Putting it away and bringing it back

`pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop and waits for a touch. Both can be called twice without harm. `setMute(true or false)` changes the sound.
