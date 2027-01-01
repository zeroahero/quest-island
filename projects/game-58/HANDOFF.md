READY

# The Moon Has a Cough (game-58)

A tiny doctor for landscapes that feel ill.

**How it plays:** slide sideways to listen, tap to knock, hold to feel the warmth; then tap something in the bag and the place it is for. More in README.md.

**What the second round added** (everything in the save has a default, old saves open with all they had, and their flowers are paid for once):

- **Turnips** are the pay (`finish`): one for a cure, one for each new flower, up to three for a hunch (cured without a mistake and without asking everything: `hunch`, `S.asked`), more from company.
- **Lost things go home.** `OWNER` says whose each find is. On the map its owner shows a bubble, pale until it is found. A tap gives it back, and it is worn from then on.
- **Animals** move into a valley at 5, 9 and 13 flowers (`LIFE_AT`, `HOMES`). One comes by in a visit there, once, and tells about one place (`gossip`).
- **The pedlar** (the turnips, top left): eight hats, and five companions with a small help each, one along at a time (`HATS`, `PALS`, `helped`). After the second cure the pedlar comes by once with a hat for nothing, a choice of two they don't own yet (`pedlarDue`, `newHats`).
- **The choir** of a finished valley (the music stand): the five places sing, the player sings it back, one note more each time. Afterwards the map hums that tune, and new tunes go on until a mistake.
- **The clinic**: sixteen small complaints, one tap each. `B.q` keeps the queue over a reload. Full pay once after each cure, half for more rounds.
- **Runaways**: after every third cure what came out runs off, each in its own way: hopping, crawling, flying or lying very still (`WAYS`). Three taps catch it. Left alone for a few seconds it is simply home.
- Four new illnesses in the last three valleys, so that each of them has something new. The first three patients after the pond have different illnesses from one game to the next (`hot` in `call`).
- When an animal moves in with the last cure of a valley, the map shows it and then walks on (`arrive`). Whatever the player starts meanwhile goes first.
- After the ending: an easy and a tricky letter (`HARD`), and stars to hang for the moon, seven pictures of five (`SKYPIC`).
- Whoever is left half-way waits as they were (`B.half`, `park`).

## Run it and test it

- Open `projects/game-58/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-58/test/check.mjs`. It also plays five whole games to the ending with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini read the code of the first finished version and looked at its pictures and a sped-up recording: 19 findings. 16 were real and 3 partly right, and all led to a change. Gemini did not run the game, and has not seen it since the fixes.
- The builder looked at pictures of every kind of screen, at 390 x 844, 360 x 640 or 1280 x 800, and one at 1920 x 950.
- A bot that sends pointer events to the real page, with the clock sped up and 0.2 to 0.4 seconds between taps, reached the ending and went eight patients past it in every run, at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom) and 1280 x 800, and in one run at 1920 x 950. About 20 reloads in each. No page errors. After the fixes the bot did it again at 390 x 844, 360 x 640 and 1920 x 950, and another bot played the whole game at 1280 x 800 with keys alone. A reload on the map opens the visit that was under way; nothing won was lost.
- Computer windows: 39 kinds of visit, 8 shuffles each, plus the map, casebook and ending were measured at 1024 x 700, 1280 x 800, 1366 x 650, 1440 x 560, 1920 x 950, 2560 x 1300 and 3440 x 1300. Nothing important is cut off, and a visit uses at least 84% of the width. From 1280 x 760 up, everything grows with the window.
- Real touches in a copy of the feed, at 390 x 844: a swipe up from five places, a swipe down, and a quick stroke out of a hold left the game from the first patient, a visit, the map, the casebook, the gift and the moon's last scenes. A visit was also tried at 360 x 640. Coming back, everything stood as it was; a hold longer than a quarter of a second keeps the sign it had already found.
- Second round: the same bot, with reloads of its own choosing, went through everything new to the ending and six letters at 390 x 844, 360 x 640, 738 x 870 and 1366 x 768, no errors. It found the one stuck screen there was, a choir left behind in the wrong valley. A second pair of eyes read the code and tried it in a browser three times: 38 findings, all acted on.
- Drawing time on a slowed-down picture of a phone: a visit takes as long as before, the map is about a fifth quicker.
- In the app itself, with the pretend Claude: the cases in `games/the-moon-has-a-cough/test.mjs`, and the ones every game gets.
- 60 shuffles of every patient: each had exactly one explanation. Someone who reasons needs no wrong remedy. Treating whatever looks ill costs about 7 wrong ones a patient, guessing about 14.

## How long it is

The bot needs 16 to 21 minutes to the ending and eight patients more, looking at everything and thinking 3 to 11 seconds a patient. No person has been timed. The guess is 35 to 60 minutes.

## What is still weak or broken

- Never tried on a real phone or by ear.
- Nobody but bots has met the harder ideas: mist, echoes, pretenders, winds that turn at night, two illnesses at once. They are shown, with one short line for mist, not explained. Gemini found the pretender and the echo unclear; both now show more, but no newcomer has tried them. After four wrong remedies a small red dot marks the ill place.
- A hunch is told after the fact only. Whether newcomers go looking for it is not known.

## What must not change

- The save key, `v: 1`, and the order of `CASES` and `FOUND`: saves refer to them by number.
- Taps, holds and slides sideways only. Nothing uses up or down. In the first quarter of a second a touch that turns up or down, or is taken by the feed (`pointercancel`), puts everything back (`undo`).
- `make` only hands out patients with exactly one explanation (`fits`). New rules must go through it too.
- A cure pays out in `finish` before the card is shown, so closing the page there loses nothing.
- The odds shown for rare finds (1 cure in 6, at the latest after nine without) are the ones in `find`.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network. It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.

- `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>busy()?0:48, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `busy` and `told`.
- Everything is laid out in units of `Z` screen points (`size`): 1 on phones, more on large computer windows. Pointer positions are divided by it.
- Script order: rules (`/* SIM` to `/* END SIM */`: rules, then patients and words), drawings (`ART`, `TOOL`, `THING`), sound, the paper and layout (`paper`, `lay`), play and time (`down`, `tick`), the picture (`draw`).
- In the feed (`document.documentElement.dataset.feed`) the strip for the swipe is already in the bottom inset, so `size` leaves only 4 px there instead of 46.
- Save key: `moon-cough-1`. Saved after every tap, remedy and choice, when hidden and on page close. Works with storage blocked.
- To stop: `pause()` ends the loop and the sound, `resume()` starts them. One animation frame, no timers.
