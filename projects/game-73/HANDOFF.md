READY

# The Glacier Is Running Late (game-73)

A village by mistake, on its way to the sea.

**How it plays:** it goes on by itself. Tap a thing in the ice and a crack runs from the nearest loose button through that thing and on; aim it so that one crack frees three. Slide sideways to look along the glacier. What turns up most decides what the village builds, and so what it becomes.

**In it:** 60 things, 25 villagers, 30 houses, 9 landscapes (seven on any one way down), an ending, and another glacier after it.

## Run it and test it

- Open `projects/game-73/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-73/test/check.mjs`. It also runs the rules to the sea twice, once untouched and once helped.
- Then by hand: a fresh start on a phone size (390 x 844) and a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, two rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 22 findings. 19 were fixed, among them: keys did not work the top buttons before the first press, a question could be answered for you while you read it, two kinds of damaged save stopped the game, pale things were hard to see on pale ice, and the sea had no flags. Round 2 brought five small ones: four were fixed, and the fifth, old words still showing after beginning again, was not to be seen in its picture (they are now cleared at once).
- Nobody has reviewed the few lines changed after round 2. They passed the builder's programs and the feed's tests.
- Two findings of round 1 were not faults: on its own page a village that was saved goes straight on by itself, which is meant; and the "swipe" that pressed buttons on one engine was made with a mouse (it does nothing now either). One could not be seen again: the book not opening while a question is open. It opens with real touches and with a mouse.
- The reviewers played about 15% of the way and did not reach the sea. The rest below was done by the builder's own programs and from pictures.
- The rules, four runs each: left alone, the sea after 71 to 75 minutes with 18 or 19 houses. An average player, 40 to 43 minutes and 26 houses. A good one, 33 to 36 minutes. The longest wait for something new was 68 seconds.
- A bot with real touches and clicks, on a sped-up clock, with reloads and swipes at awkward moments: phone sizes 390 x 844 and 360 x 640 and laptops 1366 x 768 and 1280 x 800, through the ending and into the next glacier. No errors, no tap without an effect, no swipe that did anything. Each run began part of the way along; none went from the first minute to the sea in one go. After the last fixes, shorter runs of the same kind were done again on three of these sizes, to the sea and on to the next glacier on two of them.
- The page left untouched in a browser on a sped-up clock: the sea after 70 minutes.
- 17 damaged saves, blocked storage and reduced motion: no errors.
- The feed's own tests, in a throwaway copy of the feed: all pass on phone, small phone, foldable and desk, and so does the test that it plays itself and saves nothing until the first press.

## What is still weak or not known

- Nobody has played it on a real phone, and nobody has listened to its sound. Please do both.
- Drawing took a median of 0.2 to 0.4 ms of script a frame on the builder's computer, which has no graphics card. What it does to a phone's battery was not measured.
- The first picture takes 0.2 to 0.4 seconds to make, longer on a slow phone.
- All 26 places for houses are full about three quarters of the way for a good player. After that the village only gets decorations.

## What it is closest to

- To idle games, and among them to the gentle ones in which a small village grows in the snow or the ice is cleared away.
- Shared with them: it goes on by itself, touching helps, and there is more to see the longer it runs.
- Not shared: no money, no prices, no list of upgrades, no big thing to click, no sum for time away. The touch is a matter of aim (one crack, as many things as possible), what is found decides what is built, and the whole place travels towards an ending.
- A search of the web for the name on 2 January 2027 found no game called this.

## What must not change

- The save key, `v: 1`, and the ids of things, villagers, houses and landscapes: saves refer to them.
- Left alone, it must reach the sea in 60 to 90 minutes. `test/check.mjs` watches that.
- A crack always frees at least one thing.
- Questions wait, and answer themselves after 150 seconds, but never while their card is open.
- Orange is for what is alive, and for the sign and the line that show how far things are. Nothing else.
- Nothing may be taken away, and nothing given, for being away.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function. No libraries, images or network.

- **Order of the script:** rules (`/* SIM` to `/* END SIM */`), drawing tools and things, villagers and animals, landscapes and scenes, the world and its small happenings, the picture, sound, the loop and saving, cards and book and touch.
- **Swipes:** a tap and a slide sideways are all it uses. `still: () => true` is safe: a flick up or down does nothing in play, on a card, in the book or in the ending, and was tested there with real touches.
- **Saving:** one key in `localStorage`, `glacier-running-late-1`, often and when the page is hidden. Blocked or damaged storage does no harm.
- **Names for the feed:** `save()`, `pause()`, `resume()`, the flag `muted`, the sound button `#mute`, `story()` (one line on what is going on), `pageOpen`, `busy()` (true when much moves), `demoStart()` and `demoEnd()`.
- **Playing itself before the first press:** `demoStart()` lets the game play on its own, silently, and saves nothing. At the first press somebody new goes on from the very picture on the screen: that is at most about two minutes of the glacier and one house. Somebody with a save gets their own village back.
- **What must stop when it is left:** the loop and the sound. `pause()` stops both.
