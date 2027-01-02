READY

# Fourth Floor, Party of Three (game-75)

A swapping puzzle on the front of an apartment block. Finished to its ending. Reviewed twice by three readers. The second look found every fix in order and two small things, fixed too.

## Run it and test it
- Open `projects/game-75/game/index.html`. Nothing comes from the internet.
- `node projects/game-75/test/check.mjs`: the page's rules, some parties set up by hand, and 120 evenings played by chance.

## What was tested, and how far
- A bot with real touches or clicks and a sped-up clock played every evening and the ending, in parts, after the review's fixes: 1 to 35 at 390 x 844, 31 to 60 at 360 x 640 (both with 50 points taken at the top, 140 at the bottom), 53 to 60 at 1280 x 800, 15 to 25 at 1920 x 1080. Never the whole way in one run. It reloaded the page dozens of times: nothing lost. No page errors.
- About 860 random taps since the fixes, 1,700 before them: taps, slides, cancelled touches, keys, turns of the phone: no errors, nobody lost or doubled. Empty, broken, blocked and randomly damaged saves: it opens every time.
- 72 upward swipes with real touch events on every screen since the fixes, the ending included: none changed anything. A swipe past the page while it plays itself leaves it playing itself.
- In a copy of the feed (main at 1ab48e9): `tests/show.mjs` and `tests/every.mjs` pass on phone, small phone, foldable and desk.
- Pictures looked at: 360 x 640, 390 x 844, 738 x 870, 844 x 390, 1280 x 800, 1366 x 768, 1920 x 1080, and everybody in grey at 52 x 46.
- The sound was only measured (loudness). Nobody has listened to it. No real phone.

## How long it is, and how hard
Whole journeys by the rules alone. The minutes are an estimate: 3.7 seconds a move and about one for each party.

| Player | Journeys | Minutes to the ending | Evenings done the first night |
| --- | --- | --- | --- |
| Looks at every swap | 1 | 68 | 60 of 60 |
| Looks less carefully, often takes any party | 2 | 60 and 86 | 52 and 60 |
| Takes any party, never mind the wish | 1 | 501 if nothing is skipped sooner | 31 |

- The longest time without a party was 41 seconds.
- The next evening always opens at dawn, done or not, so nobody is stuck.

## What it is closest to
Games in which two things next to each other change places to make three alike. Shared: the swap, three alike, falling down, new ones from above, a number of moves, a wish for each round. Not shared: only rows on one floor count, never columns (except on iron stairs in one building). Any two neighbors may swap, party or not. Parties change whoever is beside them. Four do not make a special piece: the party goes on for one move and takes its neighbors along. Five give a swap between any two flats. Whoever comes next is in sight. Dawn loses nothing, there are no lives, no stars, no map, nothing glossy, and nothing is sold.

## What is weak
- A careful but not brilliant player needs 60 to 85 minutes, longer than the 40 to 60 that was wanted.
- At 360 x 640 a building with seven floors has flats of 52 x 46 points.
- On a small phone, and on a wide window, the words of a wish lie over the top line for six seconds or until the first tap, never over people.

## What the first review changed
- The piano, the dog and the two friends could be walked home without a party. Now each party is good for one step, and a number on them says how many there are. Their 17 evenings have new numbers of moves.
- Which floors have had their party can be seen: a tick in the stairwell and lamps along the floor.
- While it plays itself outside the feed, it says its name and "Tap to play". Only a press that stays in place begins the game.
- Words never cover the people at home or on the roof. Callouts no longer lie on each other.
- Three new things to choose from at every cupboard. The doorstop is worth having. A wild night that ends at dawn ends the row.
- Damaged saves are checked more strictly, the keys can't be opened in the second between winning and the card, and leaving just before the ending no longer skips it.
- Dark windows are easier to tell apart, and parties keep clear of the right edge.

The second look: no "+1" in the sky while it plays itself, and the ring of a floor hangs on the elevator doors when the elevator stands there.

Left as it is: the "+1" beside the clock still passes in front of the moon for a second.

## What must not change
Taps, and slides sideways. A press shows at once but counts when the finger leaves without a swipe. A move is written down before it is shown, so a reload never loses or repeats one. The clock goes back only for a party made of people who were in sight before the move. Nobody carries a piano, leads the dog or moves the friends without a step from a party.

## For the feed
- One closed script. Save key `fourth-floor-party-of-three-1`, v:1.
- `save()`, `pause()`, `resume()`, `mute()`, flag `muted`, sound button `#mute`, `story()` gives a line on how it is going. `still:()=>true` is safe.
- It plays itself with `demoStart()`, `demoStep()`, `demoEnd()`, which fit `show` in `own.js`. Outside the feed it does so by itself.
