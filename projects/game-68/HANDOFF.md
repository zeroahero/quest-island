READY

# The River Keeps the Change (game-68)

Rock a pan of river sand until only the gold is left, and give people back what they lost.

**How it plays:** slide sideways to rock the pan. The wave takes the sand over the rim, and the gold sinks. Wild waves take the gold too. Tap to knock on the pan. Then look at the bank: lost things show as dark shapes, and there may be a seam of gold, shells, garnets, clay or a frog. Hold to dig, and let go just above the rock. Keys: left and right rock the pan and choose, Space or Enter knocks, digs and presses, Esc closes a card, M for sound.

**In it:** seven places up one river, 7 pans, 5 shovels, 31 lost things, 7 people who remark on your washing, 14 gifts that stay in the landscape, a frog with moods, a fish that leaps over every third pan, an ending in which the last pan is washed the other way round, a richer river after it, a finale when everybody has been given something, and a seventh pan for a full tin.

## Run it and test it

- Open `projects/game-68/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-68/test/check.mjs`. It also washes pans with the rules alone.
- Then play it by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, 31 December 2026, one round and a second opinion on the same version: the code, pictures, and three reviewers of whom one played it for five pans. They sent 31 findings, many of them twice. The real ones are fixed; three were wrong or on purpose. They have not seen the fixes.
- A first report that the pan hardly moves in Safari's engine was looked at again by the same reviewer, in WebKit on the new version: it was their tool, whose 24 strokes there took under two seconds together. With a pause between strokes 168 of 186 grains were gone after 24, and rocking without lifting cleaned the pan in 6 seconds.
- Nobody has played it on a real phone or listened to its sound.
- A bot that sends pointer events to the real page, with the clock sped up, reached the ending at 390 x 844, 360 x 640 (50 points taken at the top, 140 at the bottom), 1280 x 800 and 1920 x 1080, went on after it, and was reloaded 31 to 36 times in each run. No page errors, nothing found was lost.
- Real touches opened, used and closed every card and washed the last pan. A real mouse and the keys also washed, dug, bought and closed cards.
- Pictures looked at from 360 x 640 to 1920 x 1080: filled, and nothing important cut off.
- Real touches in a copy of the feed, at 390 x 844 and 360 x 640: a swipe up left the game from the first touch, four moments of washing, the bank, the middle of digging, the barrow, the tin, the map, a find, thanks, someone talking, the last pan, the river lighting up and the ending.
- Eight damaged saves and blocked storage start without errors.

## The second round (1 January 2027)

Made on the branch `claude/jolly-dijkstra-1nitou`, not on `game-68`. Copy `game/index.html`, `test/` and this file there before the game's own branch is used again, or `bring.mjs` will fetch the older game.

- New: the bank that can be read, gifts, remarks, the frog's moods, the fish, the gold wire round the rim, the map that shows what lies where, a pan that survives a reload, a longer last pan, louder small sounds, a seventh pan. In the app the pan and the bank are larger, because the strip for the swipe was left free twice.
- A reviewer read the code and played the first seven pans and the ending. Nine findings, then a second look at the fixes with two more: the same lost thing in two columns, and a shape that moved after a shallow dig. All are fixed. From their advice came a clay lump in the third pan, the frog in the bank after it, the leaping fish (a knock while he is above the pan, and he drops five specks or more), and a quarter more gold for losing only a speck or three. A third, short look covered all of that and found two small faults with the fish, both fixed.
- Bots played more than 40 whole games and 30 to 40 pans after each. 4,000 damaged saves were repaired. Tests of its own are in `games/the-river-keeps-the-change/test.mjs`.

## How long it is

Whole games by simulated players who know every move, four of each kind. Real people will take longer, perhaps twice as long.

| Player | Time to the ending | Pans | Gold kept | Perfect pans |
| --- | --- | --- | --- | --- |
| Gentle | 13 minutes | 30 | 83% | 13% |
| Average | 13 minutes | 30 | 78% | 7% |
| Hasty | 12 minutes | 30 | 66% | 5% |

After the ending the gifts take about 15 minutes more, and a full tin about 18: 10 of 12 such players had all 31 things within 68 pans. Very slow hands reach 80 to 100% perfect pans, so the trade between quick and careful is real.

## What is still weak or broken

- Never tried on a real phone. The sounds were measured (loudness, and what is left above 300 Hz), never heard.
- Quick strokes with the finger lifted each time take about 20 seconds for a pan. Rocking without lifting takes about 10.
- Without a graphics card, a frame took 16 to 20 ms on a phone-sized screen, and 45 to 57 ms at 1920 x 1080 while washing.
- A finger that is already sliding sideways must be lifted before a swipe up can leave. That is the feed's own rule for every game. A finger that has rested a quarter of a second can flick away at once.
- The last pan of the story starts again after a reload.

## What must not change

- The save key, `v: 1`, and the ids of places, pans, shovels, people and lost things: saves refer to them.
- No up or down input, no scrolling. The tin is pages, turned with buttons or a slide sideways.
- A finger that moves 8 points up or down in its first quarter of a second is a swipe and is let go. `pointercancel` takes back what the touch began.
- The first pan can't lose gold (`safe`).
- The numbers at the top of the rules belong together: gentle waves keep nine tenths, wild ones lose a third or more, and frantic ones most of it. Bigger pans are kinder. `test/check.mjs` watches this.
- The first-time hints are a drawn hand, never sentences.
- What can be seen in the bank is never taken away or replaced. A lost thing never goes over the rim. A find is never in the richest column by design (`c.r*=.72`).
- After a shallow dig the column keeps its seed `s`, so the thing lies where it lay.
- The fish comes only in a pan begun afresh (`!P.t`), so that a reload can't bring him back.
- The order of `GIFTS`: saves refer to it.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single function, so nothing is global. No libraries, images or network.

- It came through `games/bring.mjs` in a trial, untouched by hand. Nothing of the trial is on `main`.
- `own.js`: `Page.own({save, button:'#snd', muted:()=>!!B.mute, mute:()=>setMute(!B.mute), still:()=>true, rest:()=>panel?48:0, tell:told})`. It is safe with `still`.
- In `own.json`, `uses` was `save`, `setMute`, `B`, `panel` and `told`.

## Layout of the script, in order

1. **Rules**, from `/* SIM */` to `/* END SIM */`. No page access, seeded chance, steps of 1/60 s. `makePan(o)` fills a pan, `stepPan(p)` moves it on, `p.aim` from -1 to 1 is the hand, `knockPan` is a tap, `washed` says when it is done.
2. **Art**: enamel cells with wires. Each place is painted once, with the same wires in gold on their own.
3. **Things and people** (`CHAT`: what they say, `GIFTS` and where each stands: `giftAt`), then **sound**.
4. **The picture**: layout, what moves in a place, the pan, the fish (`swim`, `fishAt`, `drawFish`, `catchIt`), the bank.
5. **The game**: the save (`B`, `mend`, `pack` and `unpack` for a half-washed pan), the bank (`grow`, `stock`, `scoop`), one pan after another (`finish`), touch and keys, the loop, `draw`, the cards.

## Saving

`river-change-1` in `localStorage`, always in try/catch, with `v: 1`. The sound setting is `B.mute`. `banks` holds three columns for each place (`s` looks, `r` how rich, `o` what is odd, `f` what lies in it), `gifts` fourteen marks, `cur.w` a half-washed pan. Saves from before them open as they are. A damaged save is repaired or starts afresh, and the game also works with storage blocked.

## Putting it away and bringing it back

- `pause()` saves, stops the loop and suspends the sound. `resume()` starts the loop again. Both can be called twice without harm. The water stands still until the next touch.
- Listeners outside the game's own elements: pointermove, pointerup, pointercancel, keydown, keyup, blur, resize and pagehide on `window`, visibilitychange on `document`.
