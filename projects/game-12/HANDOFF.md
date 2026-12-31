READY

Where it stands on 31 December 2026: feature complete, played to its ending by a bot on this version. Two rounds of outside review: everything found is fixed or left on purpose, see below.

# Lost and Legged (game-12)

Run off with the luggage that runs.

**How it plays:** tap a suitcase and you run to it and claim it. Tap your rug to bring it home, tap its brass to scoop it up. Tap again to hurry. Carry cases off from the other porters' bays with the owner behind you, and slam your shutter in time.

**In it:** 6 halls, 42 cases in 7 families, 10 porters, 56 jobs, 8 hall events, 6 tools, 12 stubs, 12 people who want a case back, an ending in three runs, and round trips after it.

## Run it and test it

- Open `projects/game-12/game/index.html` in a browser. Nothing to install, nothing from the internet.
- Quick check: `node projects/game-12/test/check.mjs`. It also plays four minutes of the rules in Node, tries a damaged save and compares the odds shown with the odds drawn.
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, the sound button.

## Who has looked at it

- A bot played this version from the first tap to the ending and into the second round trip: with real touches at 390 x 844 (feed insets faked: 50 above, 140 below; 35 minutes of game time, 4 reloads) with mouse clicks at 1280 x 800 (31 minutes, 1 reload), and with keys alone at 1280 x 800. The mouse and key plays were on the page as it was before the last change to the panel buttons; the touch play was repeated after it. No page errors, nothing lost but the run in progress.
- The rules alone, average player, 12 runs of two round trips: all finished, in about 61 minutes of bot play (a person will be slower). Longest wait between rewards 88 seconds.
- A swipe up leaves at once from the hall, from the strip at the bottom, from on top of a button from the open book and from the ending: real touches in a trial copy of the feed as it is on 31 December.
- Outside review, round 1 (play, code, look): 27 findings. Fixed: swipes that cost a dash, the shutter or a tool; no travel buddy after the ending; ice using up a promised sticker; a case stuck overhead; stands and doors that did not say what they are; a book that jumped; price tags in a pile; and smaller ones. `test/check.mjs` has a test for four of them.
- Round 2: every fix confirmed, one new fault (the first tap after a swipe inside the book could be swallowed). It could not be reproduced here. Panel buttons no longer wait for the browser's click (`on` in the script), and that change came after the review.
- Left as they are, on purpose: the hall is taller than a phone, so bays pass under the board as you walk; the sticker card covers two stands for two seconds; a full rug is crowded; the empty band under the buttons is where the chat box lies.

## What is weak

- Never held by a person, never on a real phone, and its sound has never been listened to. All play so far is by bots, judged from pictures.
- Drawing took 4 to 8 ms a picture without graphics acceleration on a busy computer. Smoothness on a phone is unproven.
- Skilled players reach the ending no sooner than average ones. Skill shows in how much is taken from you and how often you are caught, not in minutes.
- On a small phone inside the feed (360 x 640 with both insets) about half the hall is in view. Arrows at the edge point to thieves.
- After losing sight of a job, "Pay to skip" in the book is the only way round it. It is not pointed out in the hall.

## What must not change

- The save key, `v: 1`, the ids of cases, porters, tools and stubs, and the order of halls, jobs and thank-you people: saves refer to them.
- The free first case never leaves the ring, and somebody with no case and no brass always gets a free one. Without that a player can be stuck.
- `ODDS`, `STICK`, `PITY` and `RAREBY` are both what is drawn and what the book shows. A case thawed, charmed or claimed is rolled by the same `sticker()`.
- One thief at a time, none under three cases, none in a panel or while the player stands still. A travel buddy is never taken.
- Round things: ring, rugs, drum shutters. No straight belt, no labels stacked over the cases: price tags hang on a string to the side.
- Taps only: no drags, no holds, no scrolling panels. No instructions at the start.
- On the last three runs only your own case can be picked up. Before that rule a player could be left holding another one.
- No real money, daily streaks, goals that count time, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: one style, markup, one script that is a single closed function. No libraries, pictures or network.

**Script, in order**
1. Rules, `/* SIM` to `/* END SIM */`: tables, `fresh`, `mend`, `start`, `open` (builds a hall from the save), `step(s, x, y, dt)`, `act` (dash or slam), `tapAt` (what a tap means), `steer` (where the feet go for it), `useTool`, `answer`, `transfer`, `store`. `s.m` is what is saved, `s.w` the hall now, `s.ev` the list of events, emptied by `events2()`.
2. Drawing: cases (`LOOK`, `bodyArt`, `caseArt`), porters (`FOLK`, `person`), halls (`THEME`, `floorArt`, `towerArt`).
3. Sound: `wake`, `tone`, `hiss`, `voice`, `SND`, `play`, `music`.
4. View: `size`, `bakeHall`, effects, `draw2`.
5. Words and panels: flap board, `hint`, `teach`, `nudge` (the hand that shows a new player where to tap), `paged` (a panel that does not fit becomes pages), the tag, `hud`, `show`/`hide`, the book, boarding pass, ending.
6. Saving, input, `events2`, `tick`, `frame`, start.

**Names for the feed**
- `save()`, `pause()`, `resume()` at the top level of the function. `pause` saves, cancels the frame loop and suspends the sound.
- Sound: button `#snd`, flag `muted`, switch `sound()`.
- State: `S`. For a line about how it is going: `S.m.hall` (0 to 5), `S.m.lap`, `S.m.ends`, `Object.keys(S.m.led).length` of 42, `HALL[S.m.hall].n`.
- `still:()=>true` in `own.js`: the game uses taps only, so a flick anywhere may change games, in the hall, in the book and in the ending. Checked with real touches in a trial copy of the feed.
- A touch that turns into a slide or is cancelled in its first 250 ms takes back the run it began. A dash, a slam, a tool or the book waits until the finger lifts, or has rested 250 ms (`press`, `later`), so a swipe never costs anything. A mouse acts at once.
- Nothing scrolls up or down. `.pick` (who comes along) moves sideways. `over` is `''` when the hall is running.
- In the feed (`document.documentElement.dataset.feed`) the board leaves out the game's name.

**Saving:** one key, `lost-and-legged-save`: `{v:1, mute, game}`. Every 4 s of play, at each job, panel and hall, on `pause()`, `pagehide` and when hidden. Works with storage blocked. A reload puts every case that was on the move back with its owner.

**What must stop:** the frame loop (`raf`), the audio context `AC`. Short `setTimeout`s move focus, and one of 250 ms (`fire`) does nothing while paused. Listeners on `window`: keydown, keyup, blur, pagehide, resize; on `document`: visibilitychange; on the reduced-motion query: change. Keys are ignored while paused.

**Window:** measured by `innerWidth` and `innerHeight` in `size()`; insets are read there from `#probe`.
