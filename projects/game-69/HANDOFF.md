READY

# The Florist Sells Pants: handing over

**Run:** open `game/index.html`. **Test:** `node test/check.mjs` (the rules, no browser, about a second).

## Who checked what
- By program: every street can be solved, stays solvable after careless play, uses accepted words only, and every move can be taken back. The ending can be built with a real word at every step.
- By robot players in a desktop browser pretending to be a phone, with real presses: all 99 streets on the main way and the ending, careful, average and careless, with reloads in the middle of moves and right after a win. Sizes 390x844, 360x640 and 1280x800. No errors on the page.
- By looking at pictures: 320x568, 360x640, 390x844, 738x870, 844x390, 1280x800, 1366x768, 1920x1080.
- In a copy of the feed: it plays itself until the first press, silently, and saves nothing of it.
- Swipes: a quick and a slow swipe up that start on a letter do nothing in the game. A touch that is taken away does nothing.
- Ten damaged saves, no storage at all, and less motion. Today's street, take back and the red number after a reload; two tabs at once; the keyboard in the open pages.
- Gemini, round 1, 2 January 2027: one played it, one read the code, one looked at pictures. 22 findings; the real ones are fixed. Not taken over: that the buttons stand at the bottom edge of a phone. That is only so where the page is told nothing of Claude's box. In the feed they stand above it.
- Gemini, round 2, the same day: all fixes in saving, take back, keyboard and words confirmed, 9 more streets played, nothing found while playing. Five small things from the code and the pictures: four fixed after that round and checked by program and in pictures, not by Gemini again. The fifth, a cat cut off at the edge, is a cat that is just walking in.
- **Not checked:** a real phone, real fingers, how it sounds to an ear, and a ten-year-old on street one.

## Weak points
- On a small phone, four or five shops have small signs and no people. Taps go to the nearest letter or gap to make up for it.
- A street can often be solved in more than one order. That is meant. The goal words are fixed, because the windows show them.
- Some customers' lines fit any word. 547 words have a line of their own.
- A few pictures could be read as another thing (a chain, a tray). The letters to hand make it clear.

## Must not change
- The save key `florist-pants-1` and the ids of the streets (the wrong words joined with dashes). Saves use them.
- The letters left over in the nine last streets: together they are the name of the last shop.
- Every word a sign can spell comes from a list read through by hand. Rude attempts are refused and not repeated back; they are kept as numbers, so nobody has to read them in the code.

## Where things are in the script
Rules (`/* SIM` to `/* END SIM */`, runs alone in Node: streets, words, `begin`, `take`, `put`, `undo`, `wayHome`, `todays`), drawing, goods, letters, people, street, sound, play, picture, pages and input.

- **Save:** one key, `v:1`. `mid` keeps every street that is half done, with what can be taken back. What another tab has done is joined in before saving. Damaged or blocked saves start fresh. `save()` does nothing while the game plays itself.
- **Stops:** `pause()` stops the loop and the sound, `resume()` starts them.
- **Sound switch:** `#snd`, `setMute(true or false)`, `M.mute`.
- **Feed:** drafts of both files written by hand are in `feed/`. Name: The Florist Sells Pants. Line: Put the runaway letters back. Nothing uses up or down, so `still` is always true. While a page is open, `panel` is not empty.
- **Plays itself:** `showStart`, `showStep(seconds)`, `showEnd`.

## Closest kind of game
Word puzzles in which letters are moved between words until all of them are right.
- **Shared:** letters move between words, and every word must be real.
- **Not shared:** there is no grid, no typing, no guessing with colored marks, no number of tries, no groups to find and no chain from one word to the next. The aim is shown as a picture of what each shop sells, every step between is a real word with a joke of its own, and the letters are small people on painted boards.
- A search of the web on 2 January 2027 found no game with this name or this idea.

## Where the words come from
Checked against the ENABLE word list, which its makers gave to the public domain, then cut down to common words and read through. Only words spelled the same in American and British English are used on the signs. All art, sound and jokes were made for this game.
