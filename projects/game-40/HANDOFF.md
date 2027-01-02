READY

# Population Forty-One (game-40)

Rule a very small country. The king is out.

**How it plays:** somebody stands at your desk and wants something. Slide left or right, or tap a stamp, and it happens at once in the country behind them. Tap people to hear what they think; from then on they hold up a yes or a no while you lean.

**In it:** 41 people with two likes, a dislike, a grudge and a mood, 113 situations and 41 quarrels, 31 laws whose traces stay, 12 buildings, 6 special events (pie, who did it, storm, haggling, parade, speech) and a vote, 70 stamps with misprints, 6 terms each in its own two inks, 4 endings, then the next generation.

## Run it and test it

- Open `projects/game-40/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-40/test/check.mjs`. It also plays 39 whole reigns with the rules alone.
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- The builder's bots. A bot with real touches played the real page from a fresh start to the ending and into the next generation at 390 x 844 (8 reloads), 360 x 640 with the app's insets, and 1280 x 800 (7 reloads). No page errors.
- 1200 reigns with the rules alone. Votes out of 41: about 21 for somebody who guesses (wins about 6 votes in 10), 32 for somebody who listens first. Somebody who always picks what pleases most but never listens gets 29.
- 6000 broken saves were tried: no errors. It also runs with saving blocked.
- One outside review by Gemini, 31 December 2026: code, pictures and video, 20 findings. 15 were right and are fixed, 4 were partly right (the overlaps on small phones, the question that hides while somebody else talks, crowding), 1 was wrong. The worst three: the first vote and the first storm could get stuck, and haggling paid a different sum than it showed. The fixes were checked by the builder's own tests, not by a second review.
- Checked in a computer window at 1280 x 800 and 1920 x 1080: opening, talks, results, album, all seven events, vote, postcard and ending, with pictures, a mouse and a whole game played by the bot at both sizes. In a big window the desk, the cards and the words grow along, the sea runs to the bottom and the picture zooms less.
- The night with the boats, 2 January 2027: the lamp could not look down far enough for the last stretch, so at most sizes every boat stopped just short of the harbor. From there the harbor now has them. `test/check.mjs` plays that night at six sizes.
- Nobody has played it on a real phone or listened to its sound.

## Swiping away

Use `still: () => true`. Real upward touches were tried in a copy of the feed at 28 moments. 25 left at once, and nothing changed in the game in any of them.
The other three are one kind of stroke: a finger that goes sideways first and then turns upward without lifting. The feed gives such a finger to the game for good (`side` in `feed/swipe.js`), so it does not change games; the next swipe does. The game itself takes a long upward turn as "nothing decided".
After the page has been away, events that run by themselves wait for a touch.

## What is still weak

- Time to the ending by a real person is not measured. The clock of the fast bot says 14 to 17 minutes without any reading; the plan is about 40.
- Somebody who listens practically never loses a vote.
- When very much has been built, the lower steps of the rock are crowded.
- A reload in a special event starts that event again.
- On a very small phone (360 x 640 in the app) the lowest step of the rock is still behind the stamps.
- While somebody you tapped is talking, the question on the desk is hidden for 3 to 7 seconds. A lean or a tap brings it back at once.

## What must not change

- The save key `population-forty-one-1`, `v: 1`, the keys of people, things (`PROP`) and situations (`SIT`), and the order of the people.
- The odds in the album are read from `SKEW` and `SURE`, the same numbers the rules use.
- No bars, no streaks, no loss for staying away. Losing a vote is a party. Whoever leaves on the ferry is back in the next term.

## Notes for moving it into the app

- One script in one closed function. Rules first (`/* SIM */` to `/* END SIM */`), then drawing, people, the country, sound, desk (`tick`, `draw`), events (`AFF`), cards, loop.
- `save()`, `pause()`, `resume()`, `mute()`, the flag `muted`, the sound button `#snd`, the open card `card`, the state `S`, and `people(S)` for the number in the corner.
- What must stop: one `requestAnimationFrame` loop and the audio context. `pause()` stops both and saves.
