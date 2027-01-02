NOT READY

# The Cats Are Not Speaking (game-76)

A logic puzzle: give each cat a place where it sees no other cat. Finished to its ending, 120 rooms. Waiting for its first review, so nobody but its maker has looked at it yet.

## Run it and test it
- Open `projects/game-76/game/index.html`. Nothing comes from the internet.
- `node projects/game-76/test/check.mjs`: the page's rules; that each of the 120 rooms has exactly one answer, counted by a solver written apart from the game's own; that each can be thought out without guessing; the last room; and 40 fresh rooms.

## What was tested, and how far
- A bot with real touches or clicks played every home at least once at 390 x 844 (50 points taken at the top, 140 at the bottom), and some homes each at 360 x 640, 1280 x 800 and 1366 x 768, the ending and a fresh room included. Reloaded on the way, nothing lost. No page errors.
- Help: every room solved from nothing but what the lamp says, and 357 rooms begun wrongly on purpose, 4,213 asks. It never said anything untrue and never ran dry.
- 28,000 random taps, cancelled touches and keys: no errors, no cat lost or doubled. 33 damaged saves and blocked saving: it opens every time.
- 128 swipes with real touches, in rooms, plans, cards and the ending: none changed anything.
- In a copy of the feed (main 1ab48e9): `show` passes on phone and desk, `every` on phone, small, desk and fold. It plays itself until the first press, saves nothing meanwhile and makes no sound.
- On a processor slowed four times: about 6 ms a picture in play, 9 ms in the ending, a fresh room made in 37 to 260 ms.
- Pictures looked at: 360 x 640, 390 x 844, 738 x 870, 844 x 390, 1280 x 800, 1920 x 1080.
- Not done: nobody has listened to the sound, no real phone, and no newcomer has tried the first three rooms. That last one matters most, because the rule is meant to be found, not read.

## How long it is, and how hard
- Hardness is the work the reasoning solver needs, averaged for each home: 13, 19, 21, 21, 26, 20, 25, 28. The sixth is lower because its new piece, the dog, settles a lot at once.
- Minutes are a guess, not measured: one to four a room, so three to six hours for the 120. Nobody has to finish them to enjoy it.

## What it is closest to
Lamp puzzles, in which lamps light rows and columns until a wall and may not shine on each other. Shared: the look along a straight line until something blocks it, and that two may not meet. Not shared: nothing has to be lit up, there is a fixed number of cats, and furniture, sun, cushions, a bowl, doors, mirrors, low tables, a dog, a kitten and a robot decide the rest. Cat puzzles with one in every row, column and coloured area look alike at first glance. None of those rules is here.

## What is weak
- The sixth home is easier than the fifth.
- At 360 x 640 with the large space at the bottom the largest rooms have places of 35 points.
- Many cats differ only in looks. Gerald, Half-Pint, the kitten and the mother are the ones with a rule.

## What must not change
Taps only. Exactly one answer to every room, and a reason for every hint. A mistake explains itself with a red line, without words. Undo and help are free. No clock, no losing, no streaks.

## For the feed
- One closed script. Save key `the-cats-are-not-speaking-1`, v:1. Every tap is saved.
- `save()`, `pause()`, `resume()`, `mute()`, flag `muted`, sound button `#mute`, `story()` gives a line on how it is going. `still:()=>true` is safe.
- It plays itself with `demoStart()`, `demoStep()`, `demoEnd()`, which fit `show` in `own.js`. Outside the feed it does so by itself for somebody new.
- The room of the day comes from the date on the device.
