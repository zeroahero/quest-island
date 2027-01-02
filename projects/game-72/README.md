# Five People, One Umbrella

Pass it round. Get everybody home dry.

**How it plays:** slide sideways to walk, and they keep walking. Tap a friend to throw them the umbrella: now you are that friend. Hold to pull everybody in close. Whoever is left out gets wet, and when most of them are soaked they vote to turn back.

**In it:** 24 streets in 6 parts of a wooden toy town, 9 friends with habits (five come along at a time), 8 umbrellas that handle differently, buses, gutters, a goose, wind, hail, trams, two weddings and a street that is a river, 35 things to go wrong in the album, an ending, and storms for all nine friends after it.

- The friends are played by the computer, and the game says so. On a computer a second person can join on the same keyboard: P.
- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they run in Node.
- Keys: left and right, Space (hold), 1 to 5 (throw), M (sound), Enter, Esc, P (second player).
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
