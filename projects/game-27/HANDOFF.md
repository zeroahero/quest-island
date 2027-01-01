READY

Where it stands on 1 January 2027: a second, bigger version. Finished, reviewed, mended, and in the feed.

## New in the second version

- **Visitors** (`happen` lays them, `passing` moves them, `doings` and `guests` draw them): washing, dandelions, post swan, train or whale, gull. They hang on the flight's seed, so every try is different. They are only there for the player, like the aunt; the other birds only meet the washing. None of them carries somebody who does nothing (`S.act`).
- **Ducklings** (`S.ck`): one is lost on every second pond, and on the special days while any are missing. A hard bump, a sheet or being puffed makes it stumble. Home when it is still with you at the pond.
- **Just so**: a fling within `JUST` (.6 s) of the third feather filling. A ring closes to show when.
- **Hats** (`HATS`): 6 from duels, 6 from days, 3 for ducklings, 3 for feathers, 6 for corn. Looks only. A new one shows on its own card (`D.res.gifts`), which survives a reload.
- **Outings** (`S.out`, `flyOut`, `settleOut`): they never touch `D.at`, `D.max`, `D.feathers` or `D.best`. A duel goes by `goalY`: everybody thinks of the next bell. Winning again makes the leader a little better.
- Saves from before open with everything kept (`mend`, and `remake` for a flight cut off half way). New fields: `hats, wear, chicks, duel, days, seen, thief, wish, just`.
- The second review found 14 things, all mended: a swan that never let go (now seven seconds, then it says goodbye), corn from a stroke up, washing in the swan's way, ducklings for nothing, pages that did not lay themselves out again in a new window size, low windows, damaged flights that wedged the game, bubbles over what matters, a clearer sign for "just so", and duel cards that say what counts.
- Duels, by bots: leaving it alone wins none, holding all the time about a quarter, sprinting for each bell nearly all, going too late about half. Grandmother Gale is still the easiest to beat when you go late.
- Measured against the version before with the same flights: drawing takes the same time, within a tenth.

# After You, Duck (game-27)

## Run it and test it

- Open `projects/game-27/game/index.html`. Nothing to install.
- Quick check: `node projects/game-27/test/check.mjs` (also flies sixty races with the rules alone).
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle of a flight, the sound button.

## Who has looked at it

The builder, with bots and pictures, and an outside reviewer who read the code and looked at pictures. No person and no real phone yet, and nobody has heard the sound.

- The review's 8 findings in the code were all real and are mended: a weather vane that did nothing, training that did not help Bertha and Mirabel, Tobias in the dark, taken rewards mixed up by a reload, a reload on the finishing line, the last map without its buttons, the space bar after the sound button, and a second meal that replaced the first. Of the 7 about the look, the fold in the paper is softer, nobody flies off the side of a phone, the line at the top keeps clear of the sound button, and the ducks on the last pond keep apart. A thick flock in a narrow valley stays thick, on purpose.
- The page fills the whole window at 1024 x 600, 1280 x 800, 1366 x 640, 1920 x 1080 and 2560 x 1300, with every page inside it.

- Rules in Node, every third or fourth flight, three times each. In time for a dry place: never touching it 0 in 100, holding all the time about 10, careless about 20, average 70 to 90, skilled about 90.
- A browser bot with real touches, its clock sped up, went from a new save through the ending (after about 45 minutes of play) and into the way home: 38 flights, 22 reloads in the middle of things, no page errors. It reacts in a quarter of a second and sees every soft place, and it came first almost every time. After that the later rivals were made smarter; against those it still comes first nearly always, but by tenths of a second. The version mended after the review was flown from a new save to the ending once more: 25 flights, 47 minutes of play, 7 reloads, no page errors.
- In a throwaway copy of the real feed, the feed's own tests for a game passed (phone, small, life, wander), and a swipe up left at once from play, a hold, every page and the ending.
- Damaged, old and blocked saves, a finger taken away, strokes up and down, edges of 50 and 140 pixels were tried.
- A picture takes about 1 ms to draw on a laptop. The first one of a flight takes 40 to 110 ms.

## What is still weak

- Sound was written, never listened to. Smoothness on a real phone is unproven.
- The bots know exactly where the soft air is. People will need longer, and may find the later lands hard. If so, lower `eng` and `pace` in `newFlight`.
- Ducks are not equal: Wendell and Colonel Mudge help most.
- Two thirds of the map is beside the route on a wide screen, and only scenery.

## What must not change

- The save key and `v: 1`; the ids of ducks, bag things and food; the order of `STAGES`, `DARES`, `CARDS`, `CHICKS`, `LEADERS` and `DAYS`; the ids in `HATS`. Saves refer to them.
- `step()` moves every bird, yours too, by the same air and breath. No rival's `eng` may be above 1.
- The odds text on the Post page and `PODDS` are the same numbers.
- No up or down moves and no scrolling pages, or the feed can no longer be left from anywhere.
- No real money, streaks, timers, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, one script in one closed function. Nothing global.

**Script, in order:** rules (`course(n, home)` lays a flight, `newFlight`, `step(S, I)` at 1/60 s, `think` for the others; `S.ev` is the list of events the page empties) · drawing (`paint` bakes a piece of map a little at a time, `birdArt`, `sprites`) · sound (`SFX`, `music`) · the flight on the screen (`draw`, `hud`, `hint`) · saving (`mend`, `D`) · pages (`showResult`, `showNext`, `showFlock`, `showMap`, `showCards`) · `ending` · touch · the loop (`tick`, `frame`).

**For the feed:** `projects/game-27/feed/own.json` and `own.js` are ready and were tried. `save()`, `pause()`, `resume()`, `setMute(true or false)`, `told()` gives one line on how it is going. Muted is the flag `mute`. The sound button is `#snd`. Pages are in `#sheet` (shown with the class `on`), and `page` holds the name of the open one.

**Swipes:** `still:()=>true`: a flick up or down anywhere changes games at any moment. In the first 250 ms of a touch 8 px more up or down than sideways undoes it; after that only `pointercancel` does, and then the sky stands still (`frozen`) until the next touch.

**Saving:** `localStorage` key `after-you-duck-1`, one object with `v: 1`, sound choice included. Saved every 4 seconds in a flight, after every choice, when hidden and on page close. A flight goes on where it was.

**What must stop:** `pause()` saves, cancels the one `requestAnimationFrame` and suspends the audio context `AC`. One harmless `setTimeout` of 0.9 s lets somebody's aunt speak. Listeners on `window`: keydown, keyup, blur, pagehide, resize, pointermove, pointerup, pointercancel; on `document`: visibilitychange, which calls `pause()` and `resume()` itself.

**Assumes the window:** `size()` reads `innerWidth` and `innerHeight`, and the edges from `#probe`. Left and right arrows, A, D and space are taken while the game is in front.
