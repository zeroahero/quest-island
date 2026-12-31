NOT READY

# Something Went Creak (game-62)

The noises of an old house argue all night. A child who can't sleep listens, and the noises come along.

**In it:** 7 parts of the house with a rule each, 41 meetings, 32 noises to find, 61 things to do, 20 quirks, 14 people and animals with a noise of their own, meetings in pairs, an ending, and the neighbours' houses after it.

## Run it and test it

- Open `projects/game-62/game/index.html`. Nothing to install, nothing from the internet.
- Quick check: `node projects/game-62/test/check.mjs` (also plays the first six meetings by the rules alone).
- By hand: a fresh start at 390x844 and 1280x800, a reload in the middle of a meeting, the sound button.

## Who has looked at it

- Not reviewed yet. What the builder's bots did is written below; nobody has played it on a real phone or listened to it.

## What was tested

- A browser bot played the real page from a new save to the ending, with real touches or a mouse and pauses between taps: 390x844 (57 minutes of game time, 42 meetings, 2 lost, 17 reloads), 1280x800 (50 minutes, 2 lost, 17 reloads), and a player who only takes the biggest number at 360x640 with the feed's edges faked (77 minutes, 24 lost, 28 reloads). No page errors, nothing lost by a reload. After those runs only the 46 px at the bottom inside the feed changed; the 1280x800 and 360x640 runs were also before some furniture was moved.
- The rules alone, whole stories: a careless player loses about 33 meetings on the way and still gets through, an average one 3, a careful one fewer than 1. Learned on the way: 16 to 18 of 64 things.
- Even matches between random teams of three, 700 of them: every noise wins between 38 and 61 in 100 (six of the weakest were made a little stronger after that and not measured again). Against the cleverest others, random taps win 4 in 100, the biggest number 29, careful play 89.
- In a copy of the feed at 390x844: a swipe up leaves at once from every kind of screen except "it was louder" and the neighbours, also from a card, in the middle of a turn, during a hold, and in the ending. Coming back, everything is as it was. At 360x640 the same for the first meeting, the room, the notebook and behind the last door.
- Damaged and half-empty saves, blocked storage, reduced movement, a turned phone: no errors. A meeting reloaded in the middle is the same to the last tooth.
- About 1 ms of script a frame for the busiest meeting on this computer. Not measured on a phone.
- The neighbours' houses were only looked at, not played through.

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
