# They Are Moving Out Upstairs

Save the coffee. Mind the piano.

**How it plays:** slide sideways to run along the café terrace, tap to use the one thing you carry. Catch what breaks, get out from under what is heavy, and push a mattress to where the piano will land.

**In it:** 35 evenings in 7 households and one last visit, 32 falling things with manners of their own, 48 meetings between them to find for the book, 12 things to carry, 10 small habits, 8 guests with wishes, a dare for every evening, an ending, and evenings without end after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Fills a phone held upright and a computer window alike. Keys: left and right, Space (what you carry), M (sound), Enter, Esc.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
