# Une fois par an: notes

- All of it is made by a script in the story's own repository (`quest/bring.mjs`). Don't change files here: change them there and run it again.
- `app.js` is the whole game with three.js (MIT). `fonts.js` holds its three fonts (SIL OFL). The licences are in `licences/`.
- There is no keyboard anywhere. Answers are made of letters or words to tap, and the name too.
- The feed's play button also opens the closed book, so nobody has to tap twice.
- The picture fills the screen. Everything to read or tap stays between the phone's bar and 46 px above Claude's box.
- When the letters would lie over a face, the picture moves up.
- `still()` is false while there are letters, notes or something to shake: those need the finger. The strip above Claude's box always moves the feed.
- The pause button has the sound switch, the years already open, and "Skip this part". The sound is the one shared switch.
- `tell()` says which visit is open and what is asked for. It never tells the story.
- What Claude says shows on a sheet of paper, and the story waits.
- The place in the story is saved as it changes, under this game's own name.
- The voices are the device's own French voice. With none, a soft murmur is heard, and all words are on screen anyway.
- It is a story that turns sad. `card` asks Claude not to say when or how unless asked.
- With no 3D it says so plainly, and swiping still works.
- Its tests `play` and `visit` play a short stretch each. With `LONG=1` they play the first 13 turns and a whole visit (`V=12` chooses which): 5 to 15 minutes each.
- Until the first press the book plays its first minutes by itself (`Show` at the end of `app.js`, and the two places that look at `showKept`). This was written here, not in the story's
  own repository: put it there too before running its script again, or it is lost. It stays with the first visit, so it gives nothing of the story away.
