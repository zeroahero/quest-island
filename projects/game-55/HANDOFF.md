READY

# The Parrot Said So (game-55)

Obey the captain. Not the parrot.

**How it plays:** hold the rope, slide the wheel sideways or tap the bell when the captain says so. Keep still when it was the parrot. Tap a crew mate who falls for him. Who is speaking always shows in the body: nose and boots, or beak and claws. Colors and voices may lie. Flags at the top right show the extra rules, two at most.

**In it:** 34 watches in 7 seas, 8 large ones that end with everybody at once, long orders of several things, three surprises in the middle of a watch (something heavy on the rope, gulls on every hat, a song to sing back from memory), 16 finds from the deep, crackers for the parrot, gold and 28 things for the ship, a rough version of every watch, 9 crew mates with a good and a bad side, 24 tattoos, 15 mishaps, 16 bottles, 5 endings, and after that endless water. One Breath ends at the first mistake, and Your Own Watch lets you make rules for somebody else.

## Run it and test it

- Open `projects/game-55/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-55/test/check.mjs`. It also plays all 34 watches with the rules alone.
- Then play it by hand: a fresh start on a phone (390 x 844) and a laptop (1280 x 800), a reload in the middle of a watch, and the sound button.

## The second version: what came in

Before, a watch was 25 to 33 single orders that all weighed the same. Nothing was won on the way, and nothing that was earned showed on the ship.

- **Long orders** (`u`, `chain`): 2 to 5 things in a row. From watch 19 he sometimes has one of them in his beak (`bit`): leave that one out. Never together with "the other way round".
- **Surprises** (`W.evs`): `haul` (hold in her turn, let go in his), `raid` (tap the gulls, not Sir), `song` (sing it back). One in each watch from the third, sometimes two from the twelfth. None of them costs a heart.
- **Crackers** (`feed`): one for every 8 right in a row, from the seventh watch. Tap him: his order is gone and he is busy for three orders. When he is right he keeps his word, and the cracker is not used.
- **He sits on things** (`z`, from watch 14) and **moves the bell and the rope** (`y`, watch 14 and later).
- **Full sail** from 10 right in a row: gold for every right one. Gold also drifts by in crates (a crate with eyes is a crab), sits in gulls and comes up on the rope. It is hers at once, also when a watch goes wrong.
- **The ship** (`SHIP`): 24 things for gold, 4 for golden swallows. Three do something (net, winch, tin), the others are only beautiful. The newest find hangs from the yard (`hang`).
- **Rough** versions of every watch done without a mistake: faster, more tricks, twice the gold, a golden swallow (`ro`).
- The save has new fields: `gold`, `hang`, `deep`, `ship`, `up`, `ro`. All have a default, so old saves open with everything in them.
- In the feed (`FEED`) the free strip is part of the covered space already, so 42 px more go to the sea.

Simulated players: careless about 90 to 110 minutes to the ending (before: about 75), average 53 (52), skilled 42 (36), with about as many failed watches as before. Somebody who acts in .65 of a second gets the heavy thing up two times out of three.
A bot with real touches played watches 1 to 34 on the page at four sizes, then rough water and 91 orders of Open Water, without an error.
Drawing one picture took 31 ms before and 30 to 37 ms now on a slow test computer, the most with everything on board.

## Who has looked at the first version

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

- Never tried on a real phone or by ear, the second version too.
- Gold runs out of things to buy for a skilled player at about the ending. The golden swallows go on.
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
