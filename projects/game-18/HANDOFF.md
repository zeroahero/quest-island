NOT READY

# The Empty Plinth (game-18)

Park statues brawl at midnight for the empty plinth.

**How it plays:** drag to move, tap to strike in a chain, flick to dash, hold to guard, with a special button and a meter that makes you a giant. Keys: arrows, J, K, L, I, U.

**In it:** statues to play, park places that break, many kinds of foe, bosses, upgrades between bouts, tricks to learn, finds to wear, an ending at dawn and harder nights after it.

## Where it stands on 31 December 2026

Playable. The builder was stopped while testing. The newest changes (words when leaving an endless run, a flag for blocked storage) were not replayed.

## Who has looked at it

- Only the builder's bots, on the page itself. The last two plays had no ending when they were stopped: at 390 x 844 after 19 wins and 6 losses, at 1280 x 800 after 11 wins and none lost. A picture from an earlier version shows the ending being reached at phone size.
- After the stop: the page opened, took drags and reloaded at 390 x 844 and 1280 x 800 with no page errors.

Nobody has played it on a real phone or listened to its sound. Gemini has been sent nothing yet.

## Left to do

1. Play this version through to the ending at 390 x 844 and 1280 x 800, and partly at 360 x 640.
2. Measure win rates and the time to the ending for careless, average and skilled players, and write them down.
3. Check that test/check.mjs is complete, write README.md with the real counts, and take the staged pictures.

## Notes for whoever goes on

- `game/index.html` is one file: style, markup, one closed function. The rules are between `/* SIM` and `/* END SIM */` and run alone in Node.
- Saved under `empty-plinth-1` by `save()`; `mend()` repairs a loaded save.
- `pause()` and `resume()` are there.
