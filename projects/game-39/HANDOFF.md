READY

# The Lawn Must Not Know (game-39)

Build a grand hotel under a perfect lawn.

**How it plays:** hold the earth beside a room to dig, let go when feet pass overhead. Tap roots and stones gently. Tap the sack to hide the earth in the garden, tap a room whose bell rings, tap the big bell to send the owner indoors. Choose what each room becomes; guests come for it. Keys: arrows choose a place, Space digs (hold), E empties the sack, B rings, F flattens a hill, S serves, 1 to 3 choose a card, Enter goes on, M for sound.

**In it:** 30 rooms, 24 guests, 22 pairs of good neighbors, 14 lost things (7 tell the story), 7 floors of earth that each dig differently, 12 things the owner tries, 8 tools, an ending, and the lawn next door after it.

## Run it and test it

- Open `projects/game-39/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-39/test/check.mjs`. It also digs for one evening with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, 31 December, through AI Studio, on commit 644a72f: one reading of the code and one look at pictures and a sped-up recording. Fifteen findings: twelve real, three partly right. All fifteen were dealt with. It has not seen the version after the fixes.
- The worst was real: on the sixth floor, The Drip, water ran back between two taps, so no stone there could ever be cleared and **the ending could not be reached**. The builder's bots had hidden it: they lifted and tapped again in the same instant, which no finger can do. The bots now lift, wait and tap. On the old version they never finish; on this one they do. `test/check.mjs` watches it.
- Also fixed: the owner no longer hears anything on his way in after the doorbell; the judge minds hills only, as she says; the mower stops when it hits a hill, so there is one owner at a time; the hidden "Change" button; a mark for the place chosen with the arrow keys; the whole last row stays shut until the seventh star; an undone press is saved as undone; more kinds of damaged saves; lost things not found yet lie next door; small words stay inside the picture and add up; every tool says what it gives; the people who wait are a thin strip under the grass; darker ground behind the buttons.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up and human pauses between taps, reached the ending at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom) and 1280 x 800, and went on next door. It was reloaded nine or ten times in each run. No page errors, and nothing was lost by a reload.
- Real touches in real time dug one whole cell on each of the seven floors.
- Real touches in a copy of the feed, at 390 x 844: a swipe up left the game from the opening, six places in play, the middle of a hold, the three cards, the evening card, the book, the story cards and the last climb. Coming back, everything stood as it was. At 360 x 640 the same for play, the cards, the evening card, the book and the climb.
- Computer window, 31 December: at 1280 x 800 and 1920 x 1080 the garden, the sky and the earth now fill the window from side to side. The hotel and the cards stay in the middle, the buttons count and the sound button are in the corners. Every card, the book, the story and the last climb were looked at in pictures at both sizes, and a bot played both to the ending. In-between windows (800 x 800, 1024 x 768, 844 x 390) were looked at too. A phone's picture is the same as before, dot for dot. In a copy of the feed its own tests for this game passed (`desk`, `phone`, `life`, `wander-phone`).
- Twenty-two damaged or odd saves, and blocked storage: the game opened each time without an error.

## How long it is

Whole games by simulated players, with a few seconds counted for every card. All 36 reached the ending:

| Player | Time to the ending |
| --- | --- |
| Skilled | 33 to 40 minutes |
| Average | 28 to 40 minutes |
| Careless | 49 to 73 minutes |

These bots read the owner's mood as a number; real people will take longer.

## What is still weak or broken

- Never tried on a real phone or by ear.
- Skilled and average players finish at about the same time: skill saves rooms, not minutes.
- The picture of the hotel is busy when several guests wait in the lobby at once.
- After the ending, the lawn next door has the same guests and rooms on new ground, with a sharper-eared owner.

## What must not change

- The save key, `v: 1`, the ids of rooms, guests, tools and lost things, and the order of `GUEST` and `PAIR`: saves refer to them.
- No up or down input, no scrolling. Long lists are pages with buttons.
- A finger that moves 8 points up or down in its first quarter of a second is a swipe: what the press did is undone, from a copy of the state taken at the press. Later a hold stays, however the thumb drifts, and `pointercancel` ends it. Then the garden stands still (`still`) until the next touch.
- Being found out costs the room nearest the surface, never the lobby, and that room comes back as it was when it is dug out.
- The first-time hints are a drawn hand, never sentences.
- `box` must win over the end of the evening in the same step, or the ending is lost. `step` and `mend` both look after that.
- On a wide window, people come and go behind the house and the tall hedge (`houses`). Keep those where they are: without them people would appear out of nothing.
- An evening never starts by itself.
- In The Drip, water never runs back past a root or stone that was reached.
- Test bots must wait between lifting and tapping.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!opt.mute, mute:()=>setMute(!opt.mute), still:()=>true, rest:()=>panel&&panel!=='pick'?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `opt`, `panel` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM` to `/* END SIM */`. `start(seed)`, `step(S, dt)` in steps of 1/60 s, `press`, `release`, `dump`, `flatten`, `ring`, `serve`, `choose`, `change`, `buy`, `next`, `nextGarden`, `mend`. `S.ev` lists what happened, for the page to show.
2. **Drawing**: letters (`GL`, `deco`), patterns (`PAT`), rooms (`ROOMS`), guests (`FOLK`), the mole, the garden.
3. **Sound**: `wake`, `tone`, `puff`, `SND`, `band` (the music, which hushes when somebody is above).
4. **The picture**: sizes, camera, earth, rooms, people, the garden above, buttons.
5. **State, cards, touch, loop**: `events`, `PANEL`, `hints`, `act`, `pd`/`pm`/`pu`/`pc`, `tick`, `loop`.

## Saving, stopping, sound

- `localStorage`, key `lawn-must-not-know-1`: everything, the evening in progress and the sound switch too. Every 4 seconds, after each big moment, when hidden and on page close.
- `pause()` stops the loop and the sound and saves. `resume()` goes on, and play waits for a touch.
- `setMute(true/false)`.
