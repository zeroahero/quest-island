READY

Where it stands on 31 December 2026: finished by its builder and tested to its ending. Gemini's round 1 (three reviewers, 22 findings on commit 3c1faf3) is judged and fixed. Round 2 found those fixes good, and four small things more, fixed since and checked by the builder only.

# Fishing for Tuesday (game-11)

Someone dropped Tuesday. Fish the sky for it.

**How it plays:** hold to aim, let go on the glow, tap on the bite, then hold and let go to keep a hoop round a wriggling catch until it is in the boat.

**In it:** 8 skies with a rule each, 48 catches, 8 big ones, 32 letters, 7 rods, 6 lines, 8 baits, 12 charms, 17 kites, derbies, an endless line, an ending.

## Run it and test it

- Open `projects/game-11/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-11/test/check.mjs` (also plays ten minutes of the rules in Node).
- Then by hand: a fresh start on a phone size (390 x 844) and a laptop (1280 x 800), a reload in the middle, the sound button.

## Who has looked at it

- The builder's bots. In Node, eight whole games for each kind of player: skilled 25 to 39 minutes to the ending, average 37 to 54, careless 62 to 84 (after the fixes of round 1). That is play only; reading cards and shopping comes on top. Lost reels: 2, 7 and 12 in 100.
- The builder's browser bot played through the page itself, with the clock sped up and reloads at awkward moments: 390 x 844 (average player), 1280 x 800 (skilled) and 360 x 640 (careless), each from a new save past the ending, without a page error. Of the last three runs none lost anything but the reel in progress. In an earlier run of about 280 fast reloads the page twice opened as a new game and found the save again at the next reload; it did not come back. A likely cause is the test itself: pages opened from a file sometimes lose their storage on a reload in this browser. The tests now use a small local server. Since then the game looks a second time before it first writes, and takes the longer save (tested with a storage that fails at the start).
- By real mouse clicks: the panels, calling the first big one, its card, the next sky, and both cards of the ending. The browser bot presses buttons by code, so it cannot see one that is covered.
- By script: blocked storage, damaged saves, reduced motion, the keyboard, pause and resume, the sound button after a reload.
- In a copy of the feed with real touches, at 390 x 844 and 360 x 640: a swipe up left the game from the first screen, idle, a button, waiting, a bite, a reel, each of the four menus and beside them, a card and the ending. It came back as it was left. The feed's own two tests of a game (phone and small) passed too. The builder's bot then played the whole game to the ending in the browser once more (390 x 844, no page error).
- Every page of every menu and the longest cards were measured at the three sizes: nothing is cut off.
- Pictures of the screens at 390 x 844, 360 x 640 (both with false phone edges of 50 and 140) and 1280 x 800.
- Gemini, round 1: one played, one read the code, one looked. Real and fixed: a catch lost by a reload on its card, Mr. Crumb's letters missing in the first sky, darts that never paused, a letter that asked for more than it said, a line nobody could read, the long line using a rule too early, a blank chart after key 4, the ending after a resize, tabs cut off, the glow hidden behind a wave, a thin seam beside shadows, weather words behind the bar, no way out of a derby, cards without a dimmed background. Not changed: no title at the start (the feed shows it), and words may lie over the kite for a few seconds on a phone.
- Gemini, round 2: the player had nothing left to report and understood the opening without words. Fixed after it: the winding sound went on while a reel waited, weather words were hard to read, the rare marks were split over two pages, the hoop looked cut off on big ones.
- No person has played it.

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
| A flick may change games | Always and everywhere: `still:()=>true`. Nothing in the game is dragged or scrolls up or down |
| How it is going | `s.m.fish`, `s.m.beat` (big ones per sky), `s.m.coins`, `s.m.fin`, `SKIES[s.m.sky].n` |

- Saves: `fishing-for-tuesday-1` (progress) and `fishing-for-tuesday-options` (sound, hints already shown). Saved every 5 s of play, after each catch, on closing a panel, when hidden and on leaving.
- **Swipes.** The game only knows a press, a hold and letting go. When the feed takes the finger (`pointercancel`), or after `pause()`, `drop()` runs: nothing is cast, and a reel stands still until the next touch, with a hand showing it. Lists are cut into pages (`pages`, `turn`: buttons, or a stroke sideways), and cards shrink until they fit.
- **For the feed:** it takes a finger after 8 px. A thumb that slides 14 px during a long hold therefore breaks off the hold (nothing is lost, the reel waits). For games that are held, a quick stroke would be a better sign than 8 px once the finger has rested a moment.
- Listeners on `window`: keydown, keyup, blur, resize, pagehide. On `document`: visibilitychange. The keys do nothing while paused.
- Edges are read from `#edge`. Everything that matters stays 46 px above the bottom one.
- Short `setTimeout`s: coins after a sale, the small note in a panel. Both are harmless when late.
