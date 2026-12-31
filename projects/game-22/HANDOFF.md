READY

Where it stands on 31 December 2026: finished, played to its ending by bots, looked at in two outside reviews, everything real in them fixed. The fixes from the second review were checked by its builder only.

# Rooms for Nobody (game-22)

A boarding house for made-up lodgers.

## Run it and test it

- Open `projects/game-22/game/index.html` in a browser.
- `node projects/game-22/test/check.mjs`: page rules, everybody has a whole story, 24 whole games in the rules, damaged saves.
- `node projects/game-22/test/repair.mjs`: a healthy save comes through `repair()` unchanged.
- `node projects/game-22/test/sim.mjs`: 180 whole games by three kinds of player. Its minutes are an estimate: game time plus guessed time for reading and looking.

## Who has looked at it

- Gemini, two rounds of three reviewers. The first played days 1 and 2, looked, and read all the code: 22 findings. The second played to day 11, looked again, and read the changes: 9 findings. No person has played it.
- Changed after the second round: a small job can be left with × (it waits), the pointing hand and "Somebody is up" come back when nothing happens, a friend can be dragged to another room (mouse: straight away; finger: after a tap), arrows stay while choosing, the counters and the pencils say what they are when tapped, the book keeps its height, an impostor who slept on the bench says so.
- Also redrawn: Mr. Dennis is a heron, Under is moss green with mushrooms, A Bad Dream is a storm cloud. Older saves show the new drawings.
- On this version: bots from a new save to the ending at 390 x 844 and 1280 x 800 (day 15 both), no page errors; every screen photographed at 1280 x 800, 1366 x 650 and 1920 x 1080 (cards and the door grow on big screens), the whole window is filled and nothing is cut off; 24 swipes in the feed copy, all left; damaged saves, blocked storage, less movement, pause, keyboard only.
- The rest of this list is from before the reviews.
- Browser bots with real touches, from a new save to the ending, game sped up, in two or three runs each: 390 x 844 (day 22), 360 x 640 with faked edges, 50 above and 140 below (day 16, and once more on day 17 with the final rules), 1280 x 800 with a mouse (day 17). No page errors, with reloads on the way.
- The 390 bot was slow because it hardly ever rearranged the house. Late in that game friends were made to open up a little faster when they are unhappy or still waiting in the yard; that change was played in the browser only from day 20 on.
- In a private copy of the feed, with `still: () => true`: 24 swipes up from every kind of screen (house, door, every job, holds, cards, night, ending), at 390 x 844 and at 360 x 640. All left.
- Over 300 damaged saves in the browser: no page errors. Those with readable rooms kept their house.
- Checked too: storage blocked, less movement, hiding and showing the page in the house, at the door, in a job and at night, letting a friend go, a day and a night with only the keyboard, opening the second street and going back.
- In Node (60 games each), time to the ending: careless 34 to 45 minutes, average 37 to 44, skilled 34 to 40. All ended. Longest wait between rewards of any kind: 37 seconds.
- With the processor slowed four times, a frame took 17 ms in the house, at the door and in a job, and 33 ms at night.

## What is still weak

- Never on a real phone and never by ear.
- How hard the door and the jobs feel is tuned with bots, not hands. Some jobs (saw, drops, tune) are nearly always three stars.
- The second street was played by a bot in the browser for its first nine days, no page errors. It has no ending of its own.
- Moving friends needs a finger or a mouse. The keyboard can do everything else that is needed to go on.
- Somebody who never rearranges the house takes a few days longer.

## What must not change

- Nothing answers to a thumb that goes up or down, and nothing scrolls. Everything is a tap, a hold or a sideways slide. A `pointercancel` always lets go.
- No written instructions before play. A drawn hand shows the move.
- An impostor at the door always differs from the drawing in something that can be seen and tapped. A new look or hat needs a check against `WEAK`. An old drawing (THEN) is explained on its back.
- The save key and `v: 1`; the ids of friends, impostors, rooms and jobs; the order of `MAIL`, `TRINK` and `LOCKS`.
- `fin`: 0 not ended, 1 the ending is still to be shown, 2 it was seen. A reload during the ending plays it again.
- Never call it a home for imaginary friends, and keep horns off anything purple and rabbit ears off Mr. Dennis: a TV cartoon has those.
- Faces under rooms before a move come from the same rules as the evening (`mood`, `swap`). Change the rules, not the faces.
- No streaks, no goals that count days, nothing lost for staying away.

## Notes for moving it into the app

One HTML file: styles, markup, one script inside a single closed function.

1. **Rules** (between `/* SIM` and `/* END SIM */`): data, `fresh`, `repair`, `newDay`, `decide`, `mood`, `place`, `evening`, `nightDone`, `newStreet`, the small jobs (`JB`) and the night.
2. **Drawing**: pencil lines, friends, rooms, the house, the door, jobs, night.
3. **Sound**: `snd`, `music`.
4. **The game around it**: cards, pointer, keys, the hand, the ending, `tick`, `draw`.

- In the feed’s `own.js`: `still: () => true`, so that a flick anywhere changes games at any moment.
- For the feed: `save()`, `pause()`, `resume()`, the flag `muted`, `setMute(v)`. The state is `m` (day, friends, rooms, locks); `MODE` is house, door, job, dusk, night or end. Sound button `#mute`.
- Saved in `localStorage`: `rooms-for-nobody-1` (progress, both streets) and `rooms-for-nobody-options` (mute).
- `pause()` saves, stops the loop and suspends the sound. Timers in the game run on the loop, so they stop with it.
- Listeners on `window`: keydown, keyup, resize, pagehide. On `document`: visibilitychange. The rest sit on the game’s own elements.
- Safe edges are read from `#probe` on every resize, and by CSS through `--safeT` and `--safeB`.
- A reload loses at most the job or the footprints being played.
