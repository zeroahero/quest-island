NOT READY

# It Was Funnier at the Other End (game-71)

A seating game: five dinner guests in the right order turn a laugh of 1 into thousands. Finished to its ending. Waiting for its first review, so nobody but its maker has looked at it yet.

## Run it and test it
- Open `projects/game-71/game/index.html`. Nothing comes from the internet.
- `node projects/game-71/test/check.mjs`: the page's rules, some laughs worked out by hand, and 300 seasons played by chance.

## What was tested, and how far
- A bot with real touches or clicks and a sped-up clock reached the ending at 390 x 844 and 360 x 640 (50 points taken at the top, 140 at the bottom), and at 1366 x 768. The newest version again at 390 x 844 and 1280 x 800. Reloaded 2 to 5 times a run, nothing lost. No page errors.
- 37,000 random taps, cancelled touches and keys: no errors, no guest lost or doubled. Empty, broken, older and blocked saves, and 40 saves damaged at random: it opens every time.
- Swipes up with real touches, 108 of them, at the table, in every choice, in the book and after a lost season: none changed anything.
- In a copy of the feed on the branch `claude/games-play-themselves`: its tests `show` and `every` pass on phone and desk. It plays itself until the first press, saves nothing meanwhile and makes no sound.
- Pictures looked at: 360 x 640, 390 x 844, 740 x 870, 844 x 390, 1280 x 800, 1366 x 768, 1920 x 1080.
- The voices were only measured (loudness, pitch, mouth shapes). Nobody has listened to them. No real phone.

## How long it is, and how hard
Rules played by bots. The minutes are an estimate: 38 seconds a course, 35 between evenings.

| Player | Journeys | Minutes to the ending | Seasons |
| --- | --- | --- | --- |
| Tries every swap | 12 | 12 to 40, half under 17 | 1 to 3 |
| Takes the best of 14 tables | 24 | 19 to 108, half under 43 | 1 to 7 |
| Takes the best of 5 tables | 16 | 29 to 139, half under 72 | 2 to 9 |

- The best order of five guests makes a laugh about 2.5 times as big as a random order of the same five.
- Ten ways to win, 40 seasons each with a bot that always prefers one kind of guest, on slightly easier numbers than now: hats 29, stripes 26, spots 26, laughing again 36, numbers 34, empty chairs 24, holding it in 29, running jokes 28, multiplying 33, adding 30.
- After every lost season every house asks 10% less, up to 70%, until one is won. The page says so.

## What it is closest to
Deck builders in which a hand is scored and helpers change the score. Shared with them: a hand of about seven, five are used, a number to reach in a few tries, one of three to choose in between. Not shared: no playing cards, no poker hands, no suits to collect into hands, no two numbers multiplied at the end, no shop, money, packs or rarities shown. Here one number runs along a table from person to person, their order decides, and laughs can be sent back.

## What is weak
- With empty chairs the bots win least often, with laughing again most often.
- At 360 x 640 with the large space at the bottom the guests are small.
- Somebody who always thinks a turn through wins the first season in about a quarter of an hour.

## What must not change
Taps only. A press shows at once but counts when the finger leaves without a swipe. The first table is laid out by hand, and its joke comes back at the very end. The laugh has no chance in it. What a guest says is what they do.

## For the feed
- One closed script. Save key `funnier-at-the-other-end-1`, v:1. A laugh is saved before it is shown, so a reload never loses or repeats one.
- `save()`, `pause()`, `resume()`, `mute()`, flag `muted`, sound button `#mute`, `story()` gives a line on how it is going. `still:()=>true` is safe.
- It plays itself with `demoStart()`, `demoStep()`, `demoEnd()`, which fit `show` in `own.js`. Outside the feed it does so by itself for somebody new.
