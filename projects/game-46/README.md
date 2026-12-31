# Nobody Ate the Cake

The cake is gone. Somebody fibs.

**How it plays:** the lights go out at a party, and when they come back the cake is eaten. Tap guests and things to collect small cards. Hold two cards together to catch a fib. Tap whoever fibbed to hear their secret, and say who ate it. Slide sideways to the next room.

**In it:** 7 parties, each with a trick of its own, 28 evenings and a last one that joins them, 24 guests with a secret each, 28 finds, 7 evenings with few looks, an ending, and new evenings without end after it. Every evening can be worked out without guessing.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit between `/* SIM` and `/* END SIM */` and run alone in Node.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
