NOT READY

# Sleepwalk Hotel (game-13)

Relight the boilers of a hotel built downwards, and wake nobody.

**How it plays:** drag to walk, further to run (noisy). Stoke each boiler by tapping in time, keep out of the way of sleepwalking guests, and get back to the lift when the bell rings.

**In it:** 5 wings, 25 floors, 10 kinds of guest and 5 big ones with a rule each, 8 porters, cards, a trolley shop, helpers, lost things to give back, an ending, and an endless lift after it.

## Where it stands on 31 December 2026

Playable from the first boiler to the ending. The builder was stopped while testing and fixing. The last fix (a reload with no candles left now ends the run properly) is in, but was not replayed.

## Who has looked at it

- Only the builder's bots. Rules in Node: skilled players reached the ending in about 50 minutes, average ones in about 44 to 97, depending on the version and the bot. Careless ones took about 95 minutes or did not get there in 133.
- A browser bot at 390 x 844 played 96 minutes of game time with 25 reloads and no page errors, but did not reach the ending: 4 wings open, 1 done. A reload twice gave back a different count of lit boilers.
- After the stop: the page opened, took drags and reloaded at 390 x 844 and 1280 x 800 with no page errors.

Nobody has played it on a real phone or listened to its sound. Gemini has been sent nothing yet.

## Left to do

1. Play it through to the ending in a browser, at 390 x 844, 360 x 640 and 1280 x 800. This has never succeeded yet.
2. Check what a reload in the middle of a floor keeps.
3. See whether it is too long or too hard: bots were tucked in 41 times in 8 runs, and careless ones got stuck on floors 16, 17 and 20 to 22.
4. Write README.md and test/check.mjs, and take the staged pictures. None of them exist yet.

## Notes for whoever goes on

- `game/index.html` is one file: style, markup, one closed function. The rules are between `/* SIM` and `/* END SIM */` and run alone in Node.
- Saved by `save()` under the key in `KEY`; `load()` and `mend()` read it back.
- `pause()` and `resume()` are there.
