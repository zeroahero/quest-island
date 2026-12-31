READY

Where it stands on 31 December 2026: finished, tested to its ending, reviewed once by three outside reviewers, and what was right in their findings is fixed. They have not seen the fixed version.

# Mind the Spoon (game-30)

A giant's spoon, through very small villages.

**How it plays:** the cart goes by itself. Slide sideways to steer, hold to slow down. The far end of the load sweeps across the squares: gather gold with it, and miss the villagers or take them along.

**In it:** 7 lands, 35 deliveries, 16 loads, 7 pullers, 6 helpers, 35 letters, 20 margin drawings, 16 dares, side roads, an ending, the washing-up.

## Run it and test it

- Open `projects/game-30/game/index.html` in a browser.
- Quick check: `node projects/game-30/test/check.mjs`. It also drives all 35 roads, and 35 made-up ones, in Node.
- Then by hand: a fresh start at 390 x 844 and 1280 x 800, a reload in the middle, the sound button.

## Who has looked at it

- Three outside reviewers (Gemini): one played the first deliveries, one looked at the pictures and the first land, one read all the code. 18 findings. Fixed: gold and passengers could be won without steering (all goals are now measured on the roads, and something stands in the middle lane), the lenses of the spectacles could not gather gold, the first road asked for two passengers and has one, the book could not be closed before the first move, people who come along wore a warning sign (now a golden arrow), a swipe up between 220 and 250 ms only braked, a damaged count of washed deliveries stopped the game, the down arrow was used, the last delivery done again skipped its result, the giant's legs and the page ended too soon, small seals and pale labels. Not found again: a first tap on Go on that did nothing (tried at four moments).
- After those fixes: played by the browser bot from a new save to the card after the ending at 390 x 844 (touch) and at 1920 x 1080 (mouse), 6 reloads each, nothing lost, no page errors. Only the drawing of the ground changed after that. Every fix has its own check by script at 390, 1280 and 1920 wide.
- Computer windows: pictures of play, every menu and the ending at 1280 x 800 or 1366 x 768 and at 1920 x 1080. It fills the window and nothing is cut off.
- Before the review, the builder's bots in Node, on every road: about 34 minutes of driving to the ending. Letters and choices come on top, and so do roads done again. Drivers that look at the end of the load earn about twice as much gold as those that look at the cart, and touch far fewer things.
- Before the review, the builder's browser bot, with real touches and the clock sped up: at 390 x 844 with the feed's edges faked it played the whole game from a new save to the card after the ending in one go, with 6 reloads that lost nothing. At 1280 x 800 with a mouse it played from the 27th delivery to the ending, and at 360 x 640 from the 14th to the 34th, not the ending. No page errors.
- Real touches: slide, hold, a drifting thumb, a swipe up in play, a touch taken away while holding, during the giant's hand, on cards and on the ending. The cart stood still each time and went on at the next touch.
- In a trial copy of the feed: the feed's own seven tests for a game passed on the fixed version (phone, small, foldable, computer window, sound and saves, wandering about), with `still:()=>true`.
- By script: blocked storage, damaged saves, less movement, keys, twelve washed deliveries, every puller with four of the helpers.
- Pictures of every kind of card at 390 x 844, 360 x 640 and 1280 x 800, and of roads in all seven lands at 390 x 844.
- No person has played it.

## What is still weak or not known

- Never on a real phone, and nobody has heard the sound.
- Speed was measured on a computer only (60 pictures a second at normal sharpness). It lowers its sharpness by itself when frames are slow.
- On 3 or 4 of the 35 roads (the napkins, the second spectacles) a cart left alone can still just reach the gold asked for.
- In a very wide window a road takes up to a second to be drawn before it starts, on the computer it was tested on.
- A delivery cannot fail. What a bad drive costs is gold, seals and the run of luck.

## What must not change

- The save key, `v: 1`, the order of `JOBS`, `MARG` and `DARES`, and the ids of pullers and helpers: saves refer to them.
- `fin` is set only after the last card of the ending. A save with delivery 34 done and no `fin` plays the ending at the next opening.
- The odds in the book come from `ODDS`. Change text and numbers together.
- `road()` lets five drivers go down each road before anything is placed. If the way a load moves is changed, every road changes with it: measure `GOALS` again (gold and passengers asked for, one pair for each road) and run the check again.

## Notes for moving it into the app

One closed function. In order: rules (`/* SIM` to `/* END SIM */`: `road`, `mover`, `move`, `trace`, `begin`, `step`), drawings, words, the page and what is on it, sound, saving and input, cards.

| What the feed needs | Name |
| --- | --- |
| Save | `save()` |
| Put away, bring back | `pause()`, `resume()` (loop and sound; `pause` saves first) |
| Silent or not | `muted`; change it with `setMute(true or false)` |
| Sound button | `#snd` |
| A flick may change games | Always and everywhere: `still:()=>true` |
| How it is going | `told()`; `meta.done`, `meta.seals`, `meta.fin` |

Saved under `mind-the-spoon-1` and `mind-the-spoon-1-sound`. In the feed (`data-feed` on the page) it leaves out its own 46 px for the swipe, because the feed counts them already.
