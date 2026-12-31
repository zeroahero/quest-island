NOT READY

# Something Went Creak (game-62)

The noises of an old house argue all night. A child who can't sleep listens, and the noises come along.

**In it:** 7 parts of the house with a rule each, 41 meetings, 32 noises to find, 61 things to do, 20 quirks, 14 people and animals with a noise of their own, meetings in pairs, an ending, and the neighbours' houses after it.

## Run it and test it

- Open `projects/game-62/game/index.html`. Nothing to install, nothing from the internet.
- Quick check: `node projects/game-62/test/check.mjs` (also plays the first six meetings by the rules alone).
- By hand: a fresh start at 390x844 and 1280x800, a reload in the middle of a meeting, the sound button.

## Who has looked at it

- Gemini, through AI Studio, on 31 December 2026: the code, and pictures with a sped-up recording. 15 findings: 10 real, 3 partly, 2 wrong. The real parts are fixed: plans stay up in pairs while the second noise is chosen, every key path works, the notebook picture opens it, all learned things can be reached, a late swipe up plays nothing, and the numbers and lines no longer lie on each other.
- A second review, by reviewers who play it, is on its way.
- Nobody has played it on a real phone or listened to it.

## What was tested

- A browser bot played the real page from a new save to the ending, with real touches or a mouse and pauses between taps, reloading as it went. On this version: 1280x800 (39 minutes of game time, 3 lost, 17 reloads), and a player who only takes the biggest number at 360x640 with the feed's edges faked (61 minutes, 24 lost, 28 reloads). Just before the last change to the rules (see "It is late" below): 1920x1080 (56 minutes, 3 lost) and 390x844 (46 minutes, 2 lost). No page errors, nothing lost by a reload.
- "It is late": the bot once met a meeting that never ended, two noises that both mend. From the 18th turn everything now gets louder for both sides, and the top line says so. The longest between menders is now 49 turns; in 120 ordinary meetings the longest is 28 and the middle one 10. `test/check.mjs` checks it.
- Computer windows, 1280x800 and 1920x1080: every screen looked at in pictures, all fill the window. Above 1280x720 everything is drawn larger (`Z` in `size()`), not further apart. Phones are drawn as before.
- The rules alone, whole stories: a careless player loses about 32 meetings on the way and still gets through, an average one 3, a careful one fewer than 1. Learned on the way: 15 to 20 of 64 things.
- Even matches between random teams of three, 900 of them: every noise wins between 38 and 61 in 100. Against the cleverest others, random taps win 3 in 100, the biggest number 27, careful play 88.
- In a copy of the feed at 390x844: a swipe up leaves at once from every kind of screen, also from a card, in the middle of a turn, during a hold, in the ending, on "it was louder" and at the neighbours'. Coming back, everything is as it was. At 360x640 the same for the first meeting, the room, the notebook, behind the last door, "it was louder" and the neighbours.
- With keys only: a meeting, the second noise, who comes next, the notebook, a page and learning. Tab goes round everything with a ring; Enter, 1 to 3, the arrows and Escape work too.
- Damaged and half-empty saves, blocked storage, reduced movement, a turned phone: no errors. A meeting reloaded in the middle is the same to the last tooth.
- About 1 ms of script a frame for the busiest meeting on this computer. Not measured on a phone.

## What is still weak

- Never heard by anybody. The sound was written, not listened to.
- Somebody who taps without looking loses often. Each loss makes that meeting a little easier (12 in 100, at most half).
- The clock of a real person is a guess: the bots' minutes include short thinking times.

## What must not change

- Save key `went-creak-1` with `v: 1`, the ids of noises, things and quirks, and the order of `MEET`: saves refer to them. `went-creak-sound` keeps the sound switch.
- What the others will do is chosen before the player chooses, and drawn truthfully. They never see the player's choice.
- The numbers on the cards come from the same function as the hits (`teeth`).
- What comes after a meeting waits in `M.q` and is saved, so closing the page never loses a noise, a lesson or the ending.
- Nothing uses up or down. Taps, holds and slides sideways only. No streaks, no loss for staying away, no real money.

## Notes for moving it into the feed

- Script order: rules (`/* SIM` to `/* END SIM */`), drawing, places and people, sound, what is kept and the flow of a meeting, screens, loop and input. One closed function.
- For the feed: `save()`, `pause()`, `resume()`, `setMute(v)`, `muted`, `V.s` (the screen), `told()` (a line or two on how it is going). Sound button: `#snd`.
- `still: () => true` is safe: a press acts when the finger lifts, and `pointercancel` takes it back. A hold that is taken away is simply over.
- To stop: the one `requestAnimationFrame` loop and the audio context. `pause()` stops both.
- Reads `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` from `#probe` on every resize.
