NOT READY

# Population Forty-One (game-40)

Rule a very small country. The king is out.

**How it plays:** somebody stands at your desk and wants something. Slide left or right, or tap a stamp, and it happens at once in the country behind them. Tap people to hear what they think; from then on they hold up a yes or a no while you lean.

**In it:** 41 people with two likes, a dislike, a grudge and a mood, 113 situations and 41 quarrels, 31 laws whose traces stay, 12 buildings, 6 special events (pie, who did it, storm, haggling, parade, speech) and a vote, 70 stamps with misprints, 6 terms each in its own two inks, 4 endings, then the next generation.

## Run it and test it

- Open `projects/game-40/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-40/test/check.mjs`. It also plays 39 whole reigns with the rules alone.
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- The builder's bots only, so far. A bot with real touches played the real page from a fresh start to the ending and into the next generation at 390 x 844 (12 reloads), 360 x 640 with the app's insets, and 1280 x 800 (4 reloads). No page errors.
- 1200 reigns with the rules alone. Votes out of 41: about 21 for somebody who guesses (wins about 6 votes in 10), 33 for somebody who listens first. Somebody who always picks what pleases most but never listens gets 29.
- 6000 broken saves were tried: no errors. It also runs with saving blocked.
- Outside reviews have not happened yet. Nobody has played it on a real phone or listened to its sound.

## Swiping away

Use `still: () => true`. Real upward touches were tried in a copy of the feed at 28 moments. 25 left at once, and nothing changed in the game in any of them.
The other three are one kind of stroke: a finger that goes sideways first and then turns upward without lifting. The feed gives such a finger to the game for good (`side` in `feed/swipe.js`), so it does not change games; the next swipe does. The game itself takes a long upward turn as "nothing decided".
After the page has been away, events that run by themselves wait for a touch.

## What is still weak

- Time to the ending by a real person is not measured. The clock of the fast bot says 14 to 17 minutes without any reading; the plan is about 40.
- Somebody who listens practically never loses a vote.
- When very much has been built, the lower steps of the rock are crowded.
- A reload in a special event starts that event again.

## What must not change

- The save key `population-forty-one-1`, `v: 1`, the keys of people, things (`PROP`) and situations (`SIT`), and the order of the people.
- The odds in the album are read from `SKEW` and `SURE`, the same numbers the rules use.
- No bars, no streaks, no loss for staying away. Losing a vote is a party. Whoever leaves on the ferry is back in the next term.

## Notes for moving it into the app

- One script in one closed function. Rules first (`/* SIM */` to `/* END SIM */`), then drawing, people, the country, sound, desk (`tick`, `draw`), events (`AFF`), cards, loop.
- `save()`, `pause()`, `resume()`, `mute()`, the flag `muted`, the sound button `#snd`, the open card `card`, the state `S`, and `people(S)` for the number in the corner.
- What must stop: one `requestAnimationFrame` loop and the audio context. `pause()` stops both and saves.
