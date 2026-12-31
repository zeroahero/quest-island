READY

# One Lump Too Many (game-36)

A duel of nerve over one full teacup, painted on blue and white china. Finished by its builder, then reviewed once from outside.

## Run it and test it

- Open `game/index.html`. Nothing to install.
- `node test/check.mjs`: page rules, 160 whole duels in Node, and that a guest decides the same for two cups that look the same but differ in secret.

## What was really tested (31 December 2026)

- Outside review: Gemini read the code of ef8f8f7 and looked at pictures and a sped-up recording of it, 17 findings. 12 were real, 4 partly, 1 wrong; all that was real is fixed. Nobody outside has looked at the fixed version, and the reviewer did not play it by hand.
- Bots in Node on the final version, 24 whole careers for each kind of player: ending after about 42 minutes (skilled), 55 (average) or 69 (careless), counting 7 seconds between duels. They win 71, 55 and 45 in 100 duels. A duel lasts 50 seconds. The longest wait for something new was about 6 minutes for a typical average player, and 15 or more for an unlucky careless one.
- Good reading with a poor hand reaches the ending sooner (55 minutes) than a good hand with poor reading (65).
- A bot earned every one of the 32 dares, a few of them rarely.
- A bot on the real page, through pointer events with the clock sped up, reached the ending of the final version from an empty save at 390x844 and at 1280x800, with 21 and 25 reloads, and went on into the second season. An earlier version also at 360x640. No page errors.
- Last check in a computer window, 1280x800 and 1920x1080, after the review: start, play, a spill, both result cards, every page and the ending, looked at in pictures. It fills the window and nothing is cut off. Two changes came out of it: above 700 wide the table, cards, pages and buttons grow with the window (the CSS variable `--z` and `V.z`), and the button for the guests comes back after the ending (it stayed hidden). A bot then reached the ending again at both sizes, before that last button fix. Sizes up to 700 wide are laid out as before.
- Real touches in Chromium: strokes up in a press, in a pour, on the tray, on every button of every page and in the last scene. The same inside a copy of the feed, with `still:()=>true`: each left at once, and nothing was lost.
- 20,000 damaged saves in Node, and seven good, old, damaged or blocked ones on the page.
- Not tested: a real phone, the sound by ear, real people.

## What is weak

- Nobody has judged by hand whether a person reads the cup as well as the bots are assumed to.
- After the seven things to find run out, finds are cups and purses of gold.
- Without a graphics card a picture takes 6 to 8 ms to draw.

## What must not change

- The save key `one-lump-1` and `v:1`, the ids of guests, things, cups and manners, and their order.
- `skin()` draws from the amount alone. Never make it lie, and never give `think()` more than `view()`.
- `press`/`cancel`: the first 250 ms can be taken back whole; after that a `pointercancel` pauses the hold and the next touch goes on with it.

## Notes for moving it into the app

- One closed function. In order: rules (`/* SIM` to `/* END SIM */`), drawing, guests, sound, the table and touch, cards and pages.
- For the feed: `save()`, `pause()`, `resume()`, the flags `mute`, `held` and `asleep`, `told()` for a line on how it goes, the sound button `#snd`. `still:()=>true` is safe. Setting `held=true` makes it wait for a touch after coming back.
- What must stop: `raf` (one animation frame loop) and the audio context `AC`. `pause()` does both. Two short `setTimeout`s after a duel are harmless.
- It measures only `innerWidth`/`innerHeight` and the safe-area insets.
