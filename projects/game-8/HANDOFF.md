READY

# Rag and Riddle (game-8)

Dig through clothes piles and pin an outfit that answers the riddle.

**How it plays:** vote for a riddle theme, flick through a pile of clothes and keep what you like, pin an outfit on a board against the clock to answer the clue words, rate the rivals' boards, and see each score explained. Ribbon points open a duel for the next venue.

**In it:** 6 venues, 176 pieces, 61 themes, 9 rivals, 12 perks, 8 house rules, 57 goals, 5 duels, a final of three boards and open play afterwards.

## Run it and test it

- Open `projects/game-8/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-8/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, two rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 28 findings: all fixed but one, which could not be made to happen again. Round 2 brought three small ones, all fixed.
- After round 2 came changes that Gemini has not seen: style choices on their own card, a Carry on button that takes one press, and small drawing and wording fixes.
- The builder's bot played the whole game twice from a new save, through all six venues, the final, the ending and two more contests, with 46 reloads each time. The second run found nothing; the failures in the first came from the bot. The final version also had a short hand-driven play on a laptop size, with a reload.
- The reviewers themselves did not get past the second venue.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never tried on a real phone or by ear. Drawing took 8 to 23 ms a frame without graphics acceleration on a busy computer; phone smoothness is unproven.
- In simulation, average players sometimes wait almost 7 minutes between goals, though other rewards continue.
- Crowded late boards overlap pieces.
- On a short phone the first bag choice and the judges' comments need a scroll.

## What must not change

- The save key, `v: 1`, and the order of pieces, themes, goals, errands, papers and venues: saves refer to them by number. Add new ones at the end only.
- Rival, skill, trim, colour and house-rule keys, and each piece's own number `u` (the final uses it to stop a piece being worn twice).
- A glint marks only a real rare or treasure. Odds shown are the real ones, with their guarantees. Change text and numbers together.
- Nothing is ever added to the player's board, and a rating pays once.
- The rivals easing off after misses is told to the player; keep the text if the rule stays.
- No real money, daily streaks, goals that count time played, loss for staying away, or faked near misses.
- Ordinary results stay quiet, big effects stay for big successes, and the next contest never starts by itself.

## Notes for moving it into the app

The app allows no frames, so where a note below suggests an iframe, keep the ids and styles inside the game's own element instead. The game does not have the `window.Game` interface of `games/README.md` yet.

One HTML file: styles, markup, then one script inside a single block, so nothing is global. No libraries, images or network.

## Layout of the script, in order
1. **Rules**, from `/* SIM` to `/* END SIM */`. No drawing or page access; runs alone in Node. `T`, `VENUES`, `RIVALS`, `D` (pieces), `THEMES`, `LEX` (clue words), `GOALS` and `ERRANDS` hold the content and tuning. `freshState()` starts, `reviveState(o)` checks and repairs a loaded save, `scoreBoard`, `judge` and `total` score a board, `rivalBoard` and `ease` make the rivals, `finish` and `finishDuel` pay out.
2. **Clothes and characters**: patterns, one drawing function per shape, `sprite` (baked once and kept), `put`, `face`.
3. **Boards and places**: board papers, `drawBoard`, the six backdrops, `place` (keeps the last one).
4. **App**: `save`, `load`, sound (`wake`, `tone`, `hiss`, `sfx`, `music`), particles, `tip`, `wait`/`skip`, cards (`sheet`, `ask`, `card`), `setScr`.
5. **Screens**: street (`goHub`, `go`), vote, piles (`startDig`), styling (`startStyle`), rating, `reveal`, `podium`, `after` (news and choices), duels and the final, `ending`, wardrobe, looks, book, rivals.
6. **Loop and input**: `VIEW` (draw and touch for each screen), `fit`, `room` (wide-screen surroundings), `frame`, pointer and keys.

`S` is what is saved. `S.step` says where the round is: intro, vote, rummage, style, rate, done.

## Saving (localStorage, always in try/catch)
- `rag-and-riddle-save`: everything, with `v: 1`. Sound and music choices are in it too.
- Saved after nearly every action, when hidden and on page close. `S.dig`, `S.wip` and `S.sub` hold an unfinished pile, an unfinished board and a handed-in board. The game also works with storage blocked.

## What must stop when the game is put away
There is no stop function yet; one has to be added. Call `save()` first, then:
- `requestAnimationFrame(frame)`: re-asks for itself for ever. Keep its id and cancel it. It drives everything, including the clocks, `wait()` and music.
- A few short `setTimeout`s, at most 0.9 s: full basket, handing in a board, story text, coin sounds, a save after a move. They are not kept, so either let them run out or guard them with a "put away" flag. The one after handing in a board opens the next screen; the board is already saved by then.
- Unfinished promises from `wait()`, `ask()` and `card()`. Dropping them is safe: a new start goes to the street, and the street offers the unfinished step.
- Listeners on `window`: keydown (two), pointerdown (two), blur, pagehide. On `document`: visibilitychange. All others sit on the game's own elements and go with them.
- The audio context `ac`: `ac.suspend()` to pause, `ac.close()` to end.
- To pause without closing: `letGo()` pauses a timed pile or board and lets go of anything held.

## Sound on and off in code
- Set `S.mute` or `S.noMusic`, call `topbar()` to update the button, then `save()`. This writes the player's own choice, so for a temporary silence use `ac.suspend()` and `ac.resume()`.
- `wake()` creates the context on the first touch. `ac` is null until then. Coming back to a visible page resumes it.

## Assumes the full window

- **31 Dec 2026: on a computer the game fills the whole window.** The old strip in the middle with scenery beside it is gone (any line below that still says so is out of date). When the window is wider than a phone, the picture is as wide as the window, play stays centred with its places carried on to both sides, and panels keep a comfortable width. Phones are unchanged.
- `fit()` and `room()` read `innerWidth` and `innerHeight`. Swap them for the host element's size. `W` and `H` are the play area. `fit()` runs every frame and only acts on a change.
- `#room` is `position: fixed` and fills the window behind the game on wide screens.
- Styles target `html, body`, `button`, headings and `*`, and plain ids and classes (`app`, `cv`, `top`, `nav`, `page`, `sheet`, `card`, `row` and others), which may clash. Put a parent selector in front of every rule. `$` is `document.querySelector`; limit it to the host element.
- `setScr` writes `data-s` on `body`; nothing reads it.
- Arrow keys, Enter, Escape, space, 1 to 8, `s`, Delete and Backspace are used during piles and boards. Limit them to the game.
- Safe-area insets are used at the top and bottom.
