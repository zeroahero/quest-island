READY

# It Was Funnier at the Other End (game-71)

A seating game: five dinner guests in the right order turn a laugh of 1 into thousands. Finished to its ending, reviewed once from outside, and mended after that.

## Run it and test it
- Open `projects/game-71/game/index.html`. Nothing comes from the internet.
- `node projects/game-71/test/check.mjs`: the page's rules, some laughs worked out by hand, and 300 seasons played by chance.

## Who reviewed it
Gemini, three reviews at once: one played it, one read the code, one looked at the pictures. 26 remarks. The mended version has not been reviewed again.

Mended:
- A second tapped guest took the first one's chair. Now each goes to the next free chair, and a place "Stand up" shows by the hand for whoever is chosen.
- Laughs inside laughs were counted wrong, which touched the butler, the cuckoo clock and three guests.
- Three guests could turn a whole laugh into 0 with the second butler. Judge Poker could be dodged with an empty first chair. Miss Middleton had no middle at six chairs.
- Words on top of words on the cards for new guests, the big number over the faces, loose words over the faces in the middle of a laugh.
- A small sign shows who wears a hat. The plates say what was done and what came of it, "+4 = 8". "from 9" shows when a course starts higher than 1.
- "Tell the joke" is pale while chairs are free and guests stand. The screen after a lost evening has its host and guests. A saved evening always gets a laugh.
- Four kinds of damaged saves. What a screen reader hears.
- Hosts made even: five ask for more or less than before.

Left alone, on purpose: no title and no "tap to play" card when it opens, because the feed shows both. Outside the feed the button says "Play" while it plays itself. `touch-action:none` stays, because the feed does its own swiping.

Not seen by the reviewers: evenings 3 to 9, 360 x 640, 1920 x 1080, and nobody listened.

## What was tested, and how far
- After the mending, a bot with real touches or clicks and a sped-up clock reached the ending at 390 x 844 (50 points taken at the top, 140 at the bottom), 360 x 640, 1280 x 800 and 1366 x 768, seating one guest after another as a person does. Reloaded 3 to 14 times a run, nothing lost. No page errors.
- 37,000 random taps, cancelled touches and keys: no errors, no guest lost or doubled. Empty, broken, older and blocked saves, and 40 saves damaged at random: it opens every time.
- Swipes up with real touches, 108 of them, at the table, in every choice, in the book and after a lost season: none changed anything.
- In a copy of the newest feed: its tests `show` (phone, desk) and `every` (phone, small, desk) pass. It plays itself until the first press, saves nothing meanwhile and makes no sound.
- Pictures looked at: 360 x 640, 390 x 844, 740 x 870, 844 x 390, 1280 x 800, 1366 x 768, 1920 x 1080.
- The voices were only measured (loudness, pitch, mouth shapes). Nobody has listened to them. No real phone.

## How long it is, and how hard
Rules played by bots. The minutes are an estimate: 38 seconds a course, 35 between evenings.

| Player | Journeys | Minutes to the ending | Seasons |
| --- | --- | --- | --- |
| Tries every swap | 14 | 12 to 32, half under 17 | 1 to 2 |
| Takes the best of 14 tables | 30 | 15 to 92, half under 39 | 1 to 6 |
| Takes the best of 5 tables | 30 | 27 to 130, half under 71 | 2 to 9 |

- The best order of five guests makes a laugh about 2.5 times as big as a random order of the same five.
- Ten ways to win, 40 seasons each with a bot that always prefers one kind of guest, before the review, on slightly easier numbers than now: hats 29, stripes 26, spots 26, laughing again 36, numbers 34, empty chairs 24, holding it in 29, running jokes 28, multiplying 33, adding 30.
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
