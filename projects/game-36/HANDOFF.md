NOT READY

# One Lump Too Many (game-36)

A duel of nerve over one full teacup, painted on blue and white china. Finished by its builder. No outside review yet.

## Run it and test it

- Open `game/index.html`. Nothing to install.
- `node test/check.mjs`: page rules, 160 whole duels in Node, and that a guest decides the same for two cups that look the same but differ in secret.

## What was really tested (31 December 2026)

- Bots in Node, 120 whole careers for each kind of player: ending after 43 minutes (skilled), 55 (average) or 71 (careless), counting 7 seconds between duels. They win 70, 53 and 43 in 100 duels. A duel lasts 48 seconds. The longest wait for something new was 6 minutes for a typical average player. Small changes to the finds came after this measurement.
- Good reading with a poor hand reaches the ending sooner (55 minutes) than a good hand with poor reading (61).
- A bot on the real page, through pointer events with the clock sped up, reached the ending from an empty save four times: twice at 390x844, once at 360x640 and once at 1280x800, with about 20 reloads each. It went on into the second and third season. No page errors. The last small changes (a button on the party and after-ending cards, the arm on wide screens) came after that and had only short checks.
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
