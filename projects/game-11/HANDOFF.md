NOT READY

Where it stands on 31 December 2026: finished by its builder and tested to its ending. Left to do: an outside review and its fixes. Gemini has been sent nothing yet.

# Fishing for Tuesday (game-11)

Someone dropped Tuesday. Fish the sky for it.

**How it plays:** hold to aim, let go on the glow, tap on the bite, then hold and let go to keep a hoop round a wriggling catch until it is in the boat.

**In it:** 8 skies with a rule each, 48 catches, 8 big ones, 32 letters, 7 rods, 6 lines, 8 baits, 12 charms, 17 kites, derbies, an endless line, an ending.

## Run it and test it

- Open `projects/game-11/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-11/test/check.mjs` (also plays ten minutes of the rules in Node).
- Then by hand: a fresh start on a phone size (390 x 844) and a laptop (1280 x 800), a reload in the middle, the sound button.

## Who has looked at it

- The builder's bots. In Node, eight whole games for each kind of player: skilled 25 to 32 minutes to the ending, average 39 to 53, careless 65 to 100. That is play only; reading cards and shopping comes on top. Lost reels: 2, 7 and 14 in 100.
- The builder's browser bot played through the page itself, with the clock sped up and reloads at awkward moments: 390 x 844 (average player), 1280 x 800 (skilled) and 360 x 640 (careless), each from a new save past the ending, without a page error. Of the last three runs none lost anything but the reel in progress. In an earlier run of about 280 fast reloads the page twice opened as a new game and found the save again at the next reload; the cause was not found and it did not come back. Since then the game looks a second time before it first writes, and takes the longer save (tested with a storage that fails at the start).
- By real mouse clicks: the panels, calling the first big one, its card, the next sky, and both cards of the ending. The browser bot presses buttons by code, so it cannot see one that is covered.
- By script: blocked storage, damaged saves, reduced motion, the keyboard, pause and resume, the sound button after a reload.
- Pictures of the screens at 390 x 844, 360 x 640 (both with false phone edges of 50 and 140) and 1280 x 800.
- No person has played it. No reviewer outside the builder has seen it.

## What is still weak or not known

- Never on a real phone, and nobody has heard the sound.
- A drawn frame took about 11 ms without graphics help on a busy computer. Phones are not measured. The game lowers its sharpness by itself when frames are slow.
- With large phone edges on a 360 x 640 screen the deep is only about 180 pixels high. It works, but it is tight.
- The hardest big ones for an average player are The Wardrobe, Old January and Tuesday, about three tries each. A careless player can go 5 to 10 minutes without a large reward while trying one. Laps, coins and an easier next try come in between.
- Most players can buy nearly every rod by the end, so the choice is what to use more than what to buy.
- A reload during a derby or the long line ends it. Catches made so far are kept.

## What must not change

- The save keys, `v: 1`, the ids of the catches, and the order of skies, rods, lines, baits, charms, kites, letters: saves refer to them by number.
- `fin` is set only when the ending has reached its last card. A save with `beat[7]` and no `fin` plays the ending at the next opening.
- Odds shown come from `traitIn`, `chances`, `PCH` and `T.newBy`. Change text and numbers together.
- The computer plays Bo, Winnie and The Admiral, and the game says so.
- No real money, streaks, goals that count time, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, then one script inside a single closed function. `kit/feedcheck` says ok.

**Layout of the script:** 1. rules, `/* SIM` to `/* END SIM */`: `T` and the tables hold the tuning, `fresh(meta)` starts, `step(s, dt)` goes 1/60 s, `press`, `release`, `next` are the player, `s.m` is what is saved, `s.ev` is emptied by `events()`. 2. drawing tools and the catches (`DRAW`). 3. places, kites, people, boat. 4. sound (`SND`, `music`). 5. state, effects, the picture (`draw`), the loop (`tick`, `frame`), input. 6. panels, cards, the ending.

| What the feed needs | Name |
| --- | --- |
| Save | `save()` |
| Put away, bring back | `pause()`, `resume()` (loop and sound; `pause` saves first) |
| Silent or not | `muted`; change it with `setMute(true or false)` |
| Sound button | `#snd` |
| Nothing to drag, so a flick may change games | `#sheet`, `#card`, `#fin` |
| How it is going | `s.m.fish`, `s.m.beat` (big ones per sky), `s.m.coins`, `s.m.fin`, `SKIES[s.m.sky].n` |

- Saves: `fishing-for-tuesday-1` (progress) and `fishing-for-tuesday-options` (sound, hints already shown). Saved every 5 s of play, after each catch, on closing a panel, when hidden and on leaving.
- Listeners on `window`: keydown, keyup, blur, resize, pagehide. On `document`: visibilitychange. The keys do nothing while paused.
- Edges are read from `#edge`. Everything that matters stays 46 px above the bottom one.
- Short `setTimeout`s: coins after a sale, the small note in a panel. Both are harmless when late.
