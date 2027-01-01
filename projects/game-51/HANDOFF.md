READY

# Whoever Yawns First (game-51)

The longest lecture in history, day nine. A yawn has got loose, and whoever catches it falls asleep. Finished by its builder and reviewed once by Gemini.

## Run it and test it

- Open `game/index.html`. Nothing to install.
- `node test/check.mjs`: page rules, and all 32 debates played with the rules alone.
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, the sound button.

## What was added on 1 January 2027

- **The wreath.** Every answer in time adds leaves (`leaf`, 28 halves for 14 painted leaves), last-moment ones more. Full and held: a Great Yawn, which nobody can answer.
- **The favourite.** From the tenth debate on, the best of the others fills a wreath of seven (`s.fav`, `lf`) and sends a great one at the player. Answered, it goes back big. A miss gives him three leaves.
- **Passers-by.** `WALK`, `stroll`, `meet`. They have seat number `PASS` (9). A yawn sent to one brings something and is loose again.
- **Olives.** Three for every debate: won, no miss, and a task of its own (`DARE`, in the order of `DEB`). They think an idea through (`more` in `IDEAS`), make somebody better at being who they are (`more` in `SELVES`), buy a third pocket and paint for the pot (`CLAYS`).
- **Standing room only.** One in each hall that is finished (`crowdFor`, `sit`). Whoever drops off is carried out, the next sits down, and every tenth is a guest with three pairs of eyes. The next try starts at half the record.
- **Odd evenings.** Every symposium has one of eight odd rules (`TWIST`), which can be picked.
- You look like who you are (`dress`), they say something as they drop off (`NAP`), and the rally is noticed at every tenth.
- Nothing half-way is lost: a debate (`mid`) and a full hall (`midc`) go on with the same eyes after a reload, each in its own place. A win counts at once, before its card.
- The late halls are harder: less time, one pair of eyes fewer from debate 20 (the help after a loss is as it was).

## Who has looked at it

- Gemini, one round with three reviewers: one played it, one judged how it looks, one read the code. They reported 19 things. Two were the same (the writing running into the flower on the rim). Mended: a won idea could be skipped, a card stayed alive under the halls, a hidden timing correction that drifted, the Stargazer's gift running out too soon, missing echoes in the cave, eyes shown at the wall that did not count, sounds cut short, a misleading note about Glibbias, a yawn leaving the pot, the lost card covering the player, columns over names, squeezed eyes on a laptop, a night that was too dark, and plain titles.
- Left as it is, on purpose: the white cloud at the end (it is the yawn), and the drawn hand on a laptop.
- The player beat only the first debate, and the look was judged on later halls from pictures only. Gemini has not seen the mended version.

## Looked at again, 1 January 2027

One reviewer, three looks, each after the faults of the last were mended. Found and mended: a half-way debate lost by playing something else, rewards counted twice after a swipe up or when the phone went away, people stood upon by passers-by, black people in a dark hall, late halls too safe, and an odd evening that could be left and never reached again.

- Rules bots: a good or average player reaches the ending in about 46 to 54 minutes and loses up to 4 debates, a poor one in up to 66 minutes with up to 15 lost. A full hall lasts 2 to 5 minutes. Odd evenings: an average player with plain ideas wins about 83 in 100 at a run of 6 and half at 10. A loss takes two off the run.
- Damaged saves: 701 full halls and 700 evenings, all mended and played to the end.
- In the feed: `games/whoever-yawns-first/test.mjs` has the cases for old saves, olives, cards, half-way debates, full halls, evenings and paint.
- Not tested: a real phone, the sound by ear, real people.

## What was really tested (31 December 2026)

- Bots with the rules alone, 16 whole games of each kind, 9 seconds counted between debates, and 0.2 to 0.4 seconds between lifting a finger and the next tap. All reached the ending:

| Player | Time to the ending (middle) | Debates won | Longest wait for something new |
| --- | --- | --- | --- |
| Good hands, good judgement | 33 minutes | 100 in 100 | 2 minutes |
| Good hands, no judgement | 45 minutes | 92 in 100 | 4 minutes |
| Average | 46 minutes | 84 in 100 | 5 minutes |
| Poor hands, good judgement | 46 minutes | 80 in 100 | 5 minutes |
| Careless | 80 minutes | 58 in 100 | 10 minutes |

- A bot on the real page, through pointer events with the clock sped up and the same gap between taps, reached the ending from an empty save at 390 x 844 and 360 x 640 (50 points taken at the top, 140 at the bottom) and at 1280 x 800, with 5 reloads in each (390 x 844 just before the very last small changes), and went on to symposiums after it. No page errors, nothing won was lost, no card or page outside its space.
- Real touches in a copy of the feed with `still:()=>true`: a swipe up at 16 moments (first debate, a rally, two yawns, the night, just as a yawn lands, in a hold, every card and page, the three parts of the ending). It left at once every time, nothing was lost, and all stood still on coming back.
- 20,000 damaged saves in Node, seven damaged, old or blocked ones on the page.
- Drawing without a graphics card, at double sharpness: 10 ms on a phone size, 14 ms at night there, 33 ms at night on a wide window.
- Not tested: a real phone, the sound by ear, real people.

## What is weak

- Timing by real people is a guess. The bots' hands spread by 30 (good) to 56 (careless) thousandths of a second.
- The first three halls are hardly ever lost.
- A duel left half-way starts again. Everything else goes on.
- The night is the heaviest picture to draw.

## What must not change

- The save key `whoever-yawns-first-1`, `v: 1`, the ids of people, selves, ideas and halls, and the order of `DEB`: saves point at them.
- `left()` may bluff in the air, but its last stretch is always the true time, so the ring never lies when it matters.
- Press, first 250 thousandths: the whole press can be taken back (`snap`, `undo`). After that a `pointercancel` makes everything hang until the next touch, and `goOn()` gives the yawn a little way back.
- The touch that goes on after a pause is not an answer.
- Nothing uses up or down. No streaks, no goals that count time.
- `spread()` grows in long rallies, so no debate can go on for ever.

## Notes for moving it into the app

- One closed function. In order: rules (`/* SIM` to `/* END SIM */`), drawing, sound, the table and touch, cards and pages, ending.
- For the feed: `save()`, `pause()`, `resume()`, `mute`, `hang()` (stand still until a touch), `panel`, `s`, `told()`, sound button `#snd`. `still:()=>true` is safe.
- To stop: `pause()` cancels the one frame loop and suspends the sound. There are no timers.
- It measures only `innerWidth`, `innerHeight` and the safe-area insets from `#probe`. In the feed (`dataset.feed`) it leaves 6 points below, elsewhere 44.

## Last check in a computer window
Played with a mouse at 1280x800 and 1920x1080: start, first debate, every card, page and hall, a debate in each hall, the wall, a duel, losing and the ending. It fills the window and nothing is cut off. Mended there: a losing title too wide for its card, a name and the last speech touching the writing round the rim. Phones are drawn as before. A bot then played from nothing to the ending at 390x844, 360x640, 1280x800 and 1920x1080 with reloads, no errors.
