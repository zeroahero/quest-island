READY

# The Parrot Said So (game-55)

Obey the captain. Not the parrot.

**How it plays:** hold the rope, slide the wheel sideways or tap the bell when the captain says so. Keep still when it was the parrot. Tap a crew mate who falls for him. Who is speaking always shows in the body: nose and boots, or beak and claws. Colors and voices may lie. Flags at the top right show the extra rules, two at most.

**In it:** 34 watches in 7 seas, 8 large scenes, 9 crew, 24 tattoos, 15 mishaps, 16 bottles, 5 endings, One Breath, Your Own Watch, and Open Water after the ending.

## Run it and test it

- Open `projects/game-55/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-55/test/check.mjs`. It also plays all 34 watches with the rules alone.
- Then play it by hand: a fresh start on a phone (390 x 844) and a laptop (1280 x 800), a reload in the middle of a watch, and the sound button.

## Who has looked at it

- The builder's bots: 60 simulated players of each kind reached the ending in about 103 minutes (careless, 85 to 121), 51 (average, 47 to 58) and 41 (skilled, 41 to 42). The average one failed about 5 watches on the way, the skilled one none.
- After the review fixes, a bot with real touches played all 34 watches and the ending on the real page, in four parts: watches 1 to 9 at 390 x 844, 10 to 18 at 360 x 640, 19 to 34 at 1280 x 800, with 20 reloads. No page errors, nothing lost but the watch in progress.
- Pictures at 1280 x 800, 1366 x 650, 1920 x 1080, 2560 x 1080 and 1024 x 768: the game fills the window and nothing important is cut off.
- Last check before going live: a mouse went through the first watch, every menu page, the 8 large watches and all 5 endings at 1280 x 800 and 1920 x 1080. On big windows the cards, hearts, flags and story text are now larger, and the little boats in the "sail" ending fill the whole sea. Phones look as before. Watches 26 to 34 at 1920 x 1080 and 1 to 9 at 390 x 844 were played again after this, and the swipes from play were tried again.
- 8000 broken saves were tried: no errors. In 36,200 orders, two that both count never stood together.
- Gemini reviewed commit 03f7ff1, once the code and once pictures and a film: 19 findings. 13 were real and are fixed, 5 were partly right, 1 was wrong. The main ones:
  - The crew page could fail to open with nobody chosen.
  - Raised feathers and the sash could not be seen on somebody behind the sail or in the barrel. Now the feathers stick out above, and the sash hangs over the front.
  - After the ending no more bottle notes came. Now replays bring the ones still missing.
  - Missing the first order made the next "Again!" impossible to get right.
  - Nell's free mistake still counted against a clean watch. Now it is really free, and only for the player's own.
  - Masts crossed the line at the top on a laptop, and speech covered faces.
- Not changed on purpose: a press held longer than a quarter of a second is kept until the feed sends `pointercancel`, and the arm leaves the picture at the bottom.
- The fixes were checked by the builder, not by a second outside review.

Nobody has played it on a real phone or listened to its sound. Please do both before it goes live.

## Swiping away

It is safe with `still: () => true`. Real strokes were tried in a copy of the feed in the first watch, in a later one, out of a hold on each of the three things, downward, on a card and in the ending. All left at once and nothing changed in the game.

- A stroke of 8 px or more up or down in the first quarter of a second is let go by the game itself. Later it relies on `pointercancel`.
- The bell counts when the finger comes up, so a press that turns into a swipe never rings it.
- After the page has been away, nothing moves until it is touched, and the order in the air gets most of its time back.

## What is still weak

- Never tried on a real phone or by ear.
- Slowed down six times, a test browser without a graphics card drew about 20 pictures a second. The game lowers its own sharpness when that happens.
- Careless players need about twice as long. Each failed try gives one more heart and a little more time, and from the fourth on a mistake costs half.
- Whether people see the difference between boots and claws quickly enough on a small phone is a guess.

## What must not change

- The save key `parrot-said-so-1`, `v: 1`, the order of the watches, and the ids of crew, tattoos and mishaps: saves refer to them.
- The truth is always on the screen, in the speaker's body. Never only in color or sound.
- Raised feathers never lie, and they and the sash show even when the speaker hides.
- No clocks, streaks, loss for staying away, or faked near misses. A bottle turns up after every second new watch at the latest. Replays bring only notes that are still missing.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single closed function. No libraries, images or network.

Layout of the script, in order: the rules (up to `/* END SIM */`); drawing people, things and tattoos; the stage; sound; play, touch and news from the rules; the picture; the endings; cards; the loop.

- **Save** (localStorage, always in try/catch): `save()` writes it, also when the page is hidden or closed. `mend()` repairs whatever is read.
- **Pause:** `pause()` saves, lets go, stops the frame loop and quiets the sound; `resume()` goes on.
- **Sound:** the button is `#snd`, `muted` says whether it is off, remembered under `parrot-said-so-mute`.
- **own.js** that worked in the copy of the feed: `save`, `button: '#snd'`, `muted: () => muted`, `still: () => true`, `rest: () => card ? 48 : 0`, and a `tell` made from `W.i`, `W.d.n`, `W.k` and `W.hearts`.
- Safe areas are measured from the probe element at every change of size.
