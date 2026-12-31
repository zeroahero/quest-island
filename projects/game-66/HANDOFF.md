READY

# Please Do Not Fold (game-66)

A card battle in an office where nobody has work. The cards are patterned paper and fold themselves into animals. Finished to its ending, reviewed twice.

## Run it and test it
- Open `projects/game-66/game/index.html`. Nothing comes from the internet.
- `node projects/game-66/test/check.mjs`: the page's rules, and all 28 people played by the rules alone.

## Who has looked at it
- Gemini in Antigravity (31 December): one played it, one looked at it, one read all the code; 31 findings. Gemini through AI Studio, code and pictures: 18 findings, many the same. Everything real was fixed or is named under "What is weak". Neither has seen the fixes. No real phone, and nobody has listened to the sound.
- A bot with real touches or clicks and a sped-up clock reached the ending: from the start at 390 x 844 (50 points taken at the top, 140 at the bottom), from person 14 at 360 x 640 and at 1366 x 768. Reloaded 15 to 39 times a run; nothing won and no duel was lost. No page errors. An earlier version also got there at 1280 x 800 from person 21 and at 844 x 390 from person 25.
- After the fixes: the ending reached again from the start at 390 x 844, and from person 14 at 1280 x 800. 36,000 more random taps without an error.
- Before the fixes: about 23,000 random taps, cancelled touches and keys: no errors.
- Swipes with real touches in a copy of the feed, 390 x 844 and 360 x 640: a swipe up left at once every time, about 170 tries: in the duel, from a lifted card, out of a hold, in the other one's turn, choosing a card, the building, the cards and the ending. Coming back, everything stood as it was, except that a lifted or looked-at card had sometimes been laid down again. That costs nothing.
- Pictures looked at: 360 x 640, 390 x 844, 740 x 870, 1280 x 800, 1366 x 768, 1920 x 1080, 2560 x 1080.

## How long it is
Rules played by bots; the minutes are an estimate (7 or 5.5 seconds a turn, 1.7 seconds a move, 18 between duels).

| Player | Journeys | Minutes to the ending | Duels lost on the way |
| --- | --- | --- | --- |
| Thinks a turn ahead | 6 | 44 to 54 | about 1 |
| Takes the best-looking move | 8 | 63 to 77 | about 8 |
| Careless | 8 | 73 to 91 | about 13 |

Everybody reached it. After each lost duel you start with 2 more hearts against that person, up to 6.

## What is weak
- The average player is slower than the 40 to 60 minutes asked for, by these estimates; the reviewer who read the rules expects 40 to 55. Hardest: Sir Steep (8), Mr. Middle (10), The Index (12).
- With five animals on a side and eight cards on a 360-wide phone everything is small.
- With five or more cards on a phone they overlap: power and health stay in sight, the names are cut until the card is tapped.
- Dragging a card does nothing. Up and down belong to the feed.
- When the pile is full (20) a new card takes the place of the plainest one by itself. It is said in words, and can be changed under "My cards".

## What must not change
Taps only. A press lifts, everything that can't be taken back waits for the finger to leave without a swipe. The first table is laid out by hand. No packs, no chance in what you win.

## For the feed
- One closed script. Save key `please-do-not-fold-1`, v:1, with the duel in it.
- `save()`, `pause()`, `resume()`, `mute()`, flag `muted`, sound button `#mute`, `story()` gives a line on how it is going. `still:()=>true` is safe.
- In the feed (`data-feed` on the body) it doesn't leave the extra 46 points free, because the feed has already added them.
