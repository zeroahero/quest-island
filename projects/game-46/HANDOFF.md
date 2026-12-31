READY

Where it stands on 31 December 2026: finished, reviewed once by Gemini, and what was real in the review is mended. The mended version was checked by its builder only.

# Nobody Ate the Cake (game-46)

The cake is gone. Somebody fibs.

## Run it and test it

- Open `projects/game-46/game/index.html` in a browser.
- `node projects/game-46/test/check.mjs`: page rules, and 147 evenings in the rules alone, each with one answer.

## Who has looked at it

- The builder: pictures of the screens, bots in Node and bots in a browser. No person's notes yet.
- Gemini, three reviewers, one round, 22 findings. Mended: the cake was whole again after a reload; "It was you!" stood in red under innocent fibbers and at the Fib Club before anything was proved; at the Fib Club somebody ruled out was not marked; the evenings with few looks never ran out; the result showed flowers where the evening had shown fewer (they are rosettes now); a finger let go far away counted as a tap; bubbles over the arrows; guests over clues; the word "you" back to front; tall thin guest cards; a tick on the wrong card; a picture made again on every frame.
- Not taken over: "Only sugar." too small (the picture caught it while it was still growing), one row of page buttons under all the columns in a wide window, and a stroke up that seemed to start an evening (not seen again; evenings start by themselves after about three seconds).
- In Node, all 28 evenings in 30 versions each: the cards always leave exactly one guest, and what the game itself works out gets there too.
- Browser bots with real touches or a mouse, clock sped up, each stretch from a save made for it, not one unbroken game. After the mending: all 29 evenings and the ending at 390 x 844 (faked edges, 50 above and 140 below), at 1280 x 800 and at 1920 x 1080; evenings 4 to 17 at 360 x 640. Some with a reload every 7 or 11 taps. No page errors. After those runs only the size of two buttons and of the last talk in wide windows changed, and evenings 27, 28 and the ending were played again.
- 70 damaged saves: no page errors. 6 of 6 evenings came back from a reload as they were.
- In a private copy of the feed, with `still: () => true`: the feed's own tests for one game all passed, and 20 swipes up at 390 x 844 (again after the mending) and 20 at 360 x 640, quick and after resting 320 ms, in play, with a card lifted, while accusing, on every kind of page and in the ending. All left, and nothing changed.
- Pretend players in Node, time to the ending: careless 31 to 40 minutes, average 35 to 40, skilled 26 to 29. The minutes are an estimate: how fast people think is a guess. Longest wait for something new: about a minute.
- No graphics card, processor slowed four times, 390 x 844: a frame took about 25 ms in play. At 1280 x 800, slowed twice, about 36 ms.

## What is still weak

- Never on a real phone and never by ear.
- How hard an evening feels was tuned with pretend players, not people.
- An evening with few looks has one look less than there are things to find. When the looks run out, what is left can be a guess.
- Reduced motion was only checked for errors.
- The tray has room for two rows on a tall phone and stays half empty early on.

## What must not change

- Nothing answers to up or down, and nothing scrolls. Everything is a tap or a sideways slide, and acts when the finger lifts. `pointercancel` always lets go without doing anything.
- No written instructions before play. A drawn hand shows each move until it has been done.
- Every evening has exactly one answer that can be worked out. `make` throws away any evening where that is not so.
- Cards never lie about what kind they are: a thing is always true, a guest may fib. At the Fib Club everybody fibs except the one who ate it.
- An innocent guest who is accused is hurt and costs a flower. The evening goes on: nobody is ever stuck. Only an evening with few looks ends there.
- The red "It was you!" stands only under somebody the cards have proved. Before that it is "You?".
- On top of the last cake stands the one who sent the invitations. Do not explain it early.
- The save key and `v: 1`; the order of `GUESTS`, `PARTIES`, `EVENINGS` and `GIFTS`: saves refer to them by number.
- No streaks, no goals that count days, nothing lost for staying away.

## Notes for moving it into the app

One HTML file: styles, markup, one script inside a single closed function.

1. **Rules** (between `/* SIM` and `/* END SIM */`): guests, parties, `make`, `another`, `suspects` (who can have done it), `test` (two cards together), `reason` and `settle` (what is known).
2. **Paper**: torn sheets, letters, people, rooms, things.
3. **Sound**: the band and the effects.
4. **The page**: size, evening, tray, accusing, ending, invitations, guest book, touch, clock.

- For the feed: `save()`, `pause()`, `resume()`, the flag `muted`, `setMute(v)`, `told()` (one line on how it is going). Sound button `#mute`.
- In the feed's `own.js`: `still: () => true`, `play` and `back` both `() => { held = false }` so that it goes straight on, `rest: () => page ? 48 : 0`.
- Saved in `localStorage`: `nobody-ate-the-cake-1` (progress) and `nobody-ate-the-cake-options` (mute).
- `pause()` saves, stops the loop and suspends the sound. Timers in the game run on the loop, so they stop with it.
- Safe edges are read from `#probe` on every resize, and by CSS through `--st` and `--sb`.
- A wide window shows several rooms at once and the pages side by side (`WIDE`).
