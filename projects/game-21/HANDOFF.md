READY

# Terribly Overdue (game-21)

Run from wild library books, carry friends out

Finished, reviewed twice and fixed.

## Run it and test it

- Open `projects/game-21/game/index.html` in a browser.
- Quick check: `node projects/game-21/test/check.mjs`. It also runs every round, and some night shifts, with somebody who presses at random.
- Then by hand: a fresh start on a phone size (390 x 844) and a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- The builder's bot played the page from a new save to the ending and three night shifts, nine times: at 390 x 844, 360 x 640 and 1280 x 800, with 7 to 36 reloads each time. No errors, and every save came back the same. It steers the game from inside; it does not use real touches.
- The same bot, allowed only a finger on the glass, played nine different rounds for two to three minutes each, without errors. It finished five of them; the last boss was still running when the time was up.
- Real touches: the first half minute, doing only what the hand on the screen shows, and swipes up to leave (below).
- In a copy of the feed: swiping up, quickly and after a long hold, left the game from every screen, in the middle of a run too, on both phone sizes. The feed's own tests for a game passed (phone, small, fold, life, wander).
- Blocked storage, damaged and old saves, less movement, keys, and leaving and coming back were tried.
- Gemini, first round: three reviewers, one read the code, one played it, one looked at it. 22 findings; what was real was fixed. They reached the second round of the first floor by hand.
- Gemini, second round: 8 smaller findings, none from the one who read the code. Fixed: prompts for touch or keys, faces in the top row that match who was carried, a crowded corner. Not changed: a slow upward stroke outside the feed does not hold the run, because in the feed the feed itself says so; and running into things only costs speed.
- Gemini has not seen the fixes after its second round. After them the bot played to the ending three more times, and the swipes and some of the feed's tests were run again. After the last of those runs of the feed's tests, only the last boss was changed: gentler, and with time to fetch the First Loan.
- Nobody has played it on a real phone or listened to it.

## What is still weak

- Never tried on a real phone or by ear. Headless drawing took 17 to 32 ms a frame without a graphics card. When frames are slow it lowers its own sharpness.
- A reload loses the round in progress.
- To the ending took the bot 50 to 90 minutes of play, reloads that threw rounds away included. The last boss is won by an average bot in a little under half of its first tries.
- A finger that has only begun to swipe may still count as a short slide in the round: the run is held as soon as the feed takes the finger.

## What must not change

- The save key, `v: 1`, the ids of pages, gear and hunters, and the order of the rounds: saves refer to them.
- `fin` means the ending is owed, `end` that it has been seen. A page closed in the middle of the ending starts it again.
- A result is counted and saved the moment a round ends (`settle`), before anything is shown.
- `move()` gives a touch up as a swipe only in its first 250 ms. After that a thumb may drift, and `pointercancel` says when the feed has taken it.
- The rules stay between their marks, seeded and without the page.

## Layout of the script

1. **Rules**: `STAGES` (floor, friends, how many are needed, time, hunters), `HUNT`, `BOSS`, `WORDS`, `PAGES`, `GEAR`, `DARES`, then `makeRound(stage, options)`, `step(round, {dx, duck, leap})` for 1/60 s, `signs(round)` for the signposts, `nightStage(n)`. `r.ev` is the list of events, emptied by the page.
2. **Drawing**: pictures cut like lino, baked once and kept. Pictures of a floor are let go on the next.
3. **View**: walls, floor, camera, small bits.
4. **Sound**: everything is made in code.
5. **Play**: the save (`mend` repairs it), `newRound`, `happen` (one line per event), `settle`, touch, keys, the hand that shows moves.
6. **What is written on the run**, 7. **cards**, 8. **the ending, the loop, stopping**.

## Moving it into the feed

- Save: `terribly-overdue-1`. It is the only key.
- `node games/bring.mjs 21`, with this `own.js`, tried in a copy of the feed:
  `Page.own({save,button:'#mute',mute:()=>setMute(!mute),muted:()=>mute,still:()=>true,play:()=>{if(mode==='wait')go()},rest:()=>mode==='card'?60:0,tell})`
  Names it uses: `save`, `mute`, `setMute`, `tell`, `mode`, `go`.
- `still:()=>true` is safe: a swipe up may take the finger at any moment. The run then stands still until the next touch.
- Stop and go on: `pause()` stops the drawing, the sound and the run and saves; `resume()` brings it back, holding still until a touch. There are no other timers that play the game.
- Sound: `setMute(true)` or `setMute(false)`.
- `tell()` is one line for Claude about where the player is.
