READY

# Sleepwalk Hotel (game-13)

Relight a sleeping hotel and wake nobody.

**How it plays:** tap where to go; tap a boiler, then tap again each time the needle is on gold. Keep out of the way of sleepwalking guests, and be back in the lift when the bell rings.

**In it:** 5 wings, 25 landings, 10 kinds of guest and 5 big ones with a rule each, 8 porters, 24 cards, a trolley of tools, 4 helpers, lost things to give back, an ending, and an endless lift after it.

## Run it and test it

- Open `projects/game-13/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-13/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- The builder's bot played it from a new save to the ending in a browser, by real touches, at 390 x 844, 360 x 640 and 1280 x 800, with reloads at awkward moments and about 800 swipes up and down in the middle of play. No page errors, and no swipe changed anything in the game.
- In a copy of the real feed (`bring.mjs 13 --trial`), all six of its tests pass: phone, small phone, foldable, sound and saves, and wandering over every button. Nothing lies under the box, and a swipe up leaves.
- Gemini, two rounds with three reviewers each: one played it, one read the code, one judged how it looks. Round 1 brought 28 findings, round 2 checked the repairs and brought 8 more, mostly small. All were real and all are mended, apart from a landing starting again after a reload, which is on purpose.
- The repairs after round 2 have not been seen by Gemini. They were checked by hand, by `test/check.mjs`, by the feed's six tests and by short plays at three sizes.
- The reviewers played up to the third landing. They read the later wings, the big guests and the ending in the code, but only the builder's bot has played them.
- Saves: 184 reloads during play from a web address, none lost.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never tried on a real phone or by ear.
- It is long: the bot needed about 1 to 3 and a half hours of play in a browser to reach the ending, depending on how careful it was.
- A reload in the middle of a landing starts that landing again: things used on it come back, candles lost on it do not, and what was picked up on it is there again.
- On a small phone the guests far away are off the screen; their sounds and the signs at the edge have to be enough.

## What must not change

- **Nothing in the game may use a drag, a hold or a scroll.** Everything is a tap, so that a swipe up can leave at any moment. Long lists are pages (`layPages`, `turn`).
- A finger that is taken away (`pointercancel`, or a move of more than 9 px) undoes the tap it began (`takeBack`).
- The save key, `v: 1`, and the ids of guests, cards, porters, helpers, tools and perks: saves refer to them.
- No instructions before play. The hand at the first boiler, and the names of guests when they are first seen, are all there is.
- Being caught on the first landing is free. Odds shown are the real ones, with their guarantees.
- No real money, daily streaks, loss for staying away, or faked near misses.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. No drawing or page access; runs alone in Node. `T` and the tables hold the tuning. `newSave`, `mend`, `newRun`, `newFloor`, `step(s, input, dt)`; `order(s, x, y, run)` is a tap on the floor and `steer` walks it. `s.ev` is the list of things that happened, for the page to show, and must be emptied.
2. **Drawing** of people, boilers and furniture; then the floors.
3. **Sound** (`A`): `start`, `vol`, `sleep`, `fx`, `tick`.
4. **Panels and words**: front desk, staff, book, cards, lift, tips.
5. **The page**: size, touch and keys, `draw`, `tick`, `frame`, `pause`, `resume`, `begin`.

## Saving

`localStorage`, always in try/catch, key `sleepwalk-hotel-1`, with `v: 1`. Works with storage blocked, and `mend()` repairs a damaged save.

## Notes for moving it into the app

- `save()`, `pause()` and `resume()` are there. `pause()` stops the frames, the sound and the keys, and saves; it opens no menu. `resume()` gives 1.6 seconds in which nobody can see or catch the porter.
- In `own.js`: `still: () => true` (a flick anywhere may always change games), the sound button is `#snd`, and `S.mute` says whether it is off.
- Inside the feed (`dataset.feed`) the game leaves out its own title.
- Safe areas are read from the element `#probe` (`env(safe-area-inset-…)`), so it follows whatever space the feed gives.
- `size()` reads `innerWidth` and `innerHeight`. `#stage` holds everything.
- The endings and panels are ordinary buttons. The canvas is `#c`.
