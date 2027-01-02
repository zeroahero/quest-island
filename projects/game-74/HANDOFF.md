READY

# Two Spoons Make a Ladle (game-74)

Put two alike together and refill Grandma's house.

**How it plays:** tap a thing on the shelf, then its twin: they rush at each other and become one bigger thing. If that lands beside its own twin, they go on by themselves (a clatter). Tap or hold the drawer for more. Tap a pale shape in the room, or a relative at the door, to hand over what they want.

**In it:** 88 things in 12 chains, 20 odd pairs, 9 rooms, 15 relatives, 8 kinds of present, an ending, and a street of neighbors after it.

## Run it and test it

- Open `projects/game-74/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-74/test/check.mjs`. It plays twelve whole games with the rules alone, with saving and loading on the way, and tries damaged saves.

## Who has looked at it

- Its builder's bots. With the rules alone: 450 whole games (careless, average, skilled), none got stuck. In a browser: the whole game to the ending and two houses on with a mouse at 1366x768; with real touches rooms 1 to 7 at 390x844, and room 6 to the ending and beyond at 360x640.
- 234 swipes up and down with real touches over play, the book and a finished room: none changed anything. 25 reloads at odd moments: nothing lost.
- In a local copy of the feed, `tests/every.mjs` (all seven cases) and `tests/show.mjs` passed with the own files below.
- Gemini, round 1 (two players and a reader of the code): 21 findings. 20 were fixed, among them a drawer that lost things after a reload, a hold that could not be taken back by a swipe, and shapes that piled up in the rooms. One was left: the empty green cupboard low on a phone is the place Claude's own box covers.
- Gemini, round 2: the fixes from round 1 hold; 9 smaller findings. 7 were fixed, among them a button that gave a thing away while it looked as if it kept it, and the rooms were spread out once more. Two were left: the Book and Sound buttons sit lower on a small phone because the feed keeps the top free, and a swipe that begins during the demonstration ends it. Gemini has not seen these last fixes.
- After that: the whole game again by bots at 390x844 and 1366x768, to the ending and two houses on, and all the tests above again.
- Nobody has played it on a real phone or listened to its sound yet.

## Which game it is closest to

Searched on 2 January 2027, by name and by idea. Nothing with this name turned up. It is closest to the merging games with a family house and a story. Shared: two alike make the next one, and a grandmother with a house. Not shared: a square board, things that make other things and run out, energy, waiting, orders along the top, coins, levels, buying, a mystery, tools and antiques. Here there are three shelves, one drawer that shows truly what it holds and never runs dry, clatters along a shelf, odd pairs, and chains that turn absurd (two libraries make an owl).

## What is weak

- Length is an estimate: bots that tap like a person need 18 to 34 minutes without reading or watching; a person should need about 35 to 50.
- Most players will end with many wishbones they never needed.
- The middle of a room can go two minutes without anything new for a careless player.

## What must not change

- The save key `two-spoons-make-a-ladle-1`, `v: 1`, the numbers of things (chain times ten plus size), the order of rooms, wants, relatives and odd pairs: saves refer to them.
- Only taps and holds. A tap counts when the finger lifts, and not if it turned into a stroke or a `pointercancel`.
- The pictures and numbers on the drawer are exactly what is in it. All of it comes out before it is filled again, and it is filled from what is needed.
- The odds in the book are read from the same numbers the rules use (`WHOP`, `WHMAX`).
- Never stuck: with full shelves and no move, `rescue` swaps the two least things for the twin of one that is there, free.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function.

`own.json`: `uses` is `save`, `setMute`, `mute`, `page`, `told`, `resume`, `demoOn`, `demoStep`, `demoOff`, `DM`. Colour `#a9cdb0`. About: "Put two alike together and refill the house".

`own.js`:

```js
Page.own({
 save, button:'#snd', mute:()=>setMute(!mute), muted:()=>mute, still:()=>true, rest:()=>page?100:0, back:()=>resume(), tell:told,
 show:{start(){demoOn()},step(){DM.t-=.05;if(DM.t<=0)demoStep()},end(){demoOff()}}
});
```

- It is safe with `still`.
- It plays itself on its own page too. The real shelves are put aside in `DM.S` and come back at the first press. Somebody new begins with the same shelves the demonstration begins with, not with what it had made: the first clatter is the best joke in the game and should be theirs.
- What must stop: `requestAnimationFrame(frame)` and the sound (`AC`). `pause()` and `resume()` do both. There are no timers.

## Layout of the script, in order

1. **Rules**, `/* SIM` to `/* END SIM */`: `CH` chains, `ODD` odd pairs, `ROOM`, `KIN` relatives, `fill`/`draw` the drawer, `pair` and `clang`, `put`, `snap`, `onward`, `street`, `mend`. `S.ev` is the list of events, and it must be emptied.
2. **Drawing**: `A` every thing as a few shapes, `enamel` bakes it, `ODDART`, `figure` the family, `bare` the rooms.
3. **Sound**: `MAT` what a thing is made of, `strike`, `SND`, `music`.
4. **The screen**: `layout`, `scene`, `backdrop`, `drawer`, `shelf`, `wall`, `plate`, and `heard`, which shows events one after the other.
5. **The ending** (`finale`), taps (`tap`), fingers, keys, the book, playing itself, saving, the loop.
