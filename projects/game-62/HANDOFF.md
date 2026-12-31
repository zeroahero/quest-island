READY

# Something Went Creak (game-62)

The noises of an old house argue all night. A child who can't sleep listens, and the noises come along.

**In it:** 7 parts of the house with a rule each, 41 meetings, 32 noises to find, 61 things to do, 20 quirks, 14 people and animals with a noise of their own, meetings in pairs, an ending, and the neighbours' houses after it.

## Run it and test it

- Open `projects/game-62/game/index.html`. Nothing to install, nothing from the internet.
- Quick check: `node projects/game-62/test/check.mjs` (also plays the first six meetings by the rules alone).
- By hand: a fresh start at 390x844 and 1280x800, a reload in the middle of a meeting, the sound button.

## Who has looked at it

- Gemini, through AI Studio, on 31 December 2026: the code, and pictures with a sped-up recording. 15 findings: 10 real, 3 partly, 2 wrong. The real parts are fixed: plans stay up in pairs while the second noise is chosen, every key path works, the notebook picture opens it, all learned things can be reached, a late swipe up plays nothing, and the numbers and lines no longer lie on each other.
- Three fresh Gemini reviewers on 31 December 2026: one played to break it, one read the code, one looked. 27 findings. Fixed: a won meeting could be thrown away with the back arrow while it was ending; listening looked like a tap though it is a hold (now a ring fills under the hand, a tap also counts a little, and it is quicker); late in a meeting, or with "if just hit", a card's number could be off by a little; at the neighbours' from Number 15 a noise could have more teeth than its wheel; two quirks that did not always work; the first turn can no longer be wasted; the sleeper lies in the bed and the cat on the rug on a laptop; the signs for a plan have a word under them; a card that can't be used says why.
- Left as it is, on purpose: no explanation of the signs at the start (the owner's wish); a deep breath counts once the ring is full, even if the finger then slides away; quick things and breaths still go first in the Cellar; noises that are still asleep are faint.
- The fixes after that review were checked by the builder only.
- Nobody has played it on a real phone or listened to it.

## What was tested

- A browser bot played the real page from a new save to the ending on this version, with real touches or a mouse and pauses between taps, reloading as it went: 1280x800 (49 minutes of game time, 5 lost), 390x844 (52 minutes, 5 lost), and a player who only takes the biggest number at 360x640 with the feed's edges faked (65 minutes, 27 lost). No page errors, nothing lost by a reload. 1920x1080 was played through on the version before the last fixes.
- The number on a card against what lands: 1,620 hits, none different.
- "It is late": the bot once met a meeting that never ended, two noises that both mend. From the 18th turn everything now gets louder for both sides, and the top line says so. The longest between menders is now 49 turns; in 120 ordinary meetings the longest is 28 and the middle one 10. `test/check.mjs` checks it.
- Computer windows, 1280x800 and 1920x1080: every screen looked at in pictures, all fill the window. Above 1280x720 everything is drawn larger (`Z` in `size()`), not further apart. Phones are drawn as before.
- The rules alone, whole stories: a careless player loses about 35 meetings on the way and still gets through, an average one 2, a careful one fewer than 1. Learned on the way: 15 to 20 of 64 things.
- Even matches between random teams of three, 900 of them: every noise wins between 38 and 63 in 100. Against the cleverest others, random taps win 2 in 100, the biggest number 28, careful play 89.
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
