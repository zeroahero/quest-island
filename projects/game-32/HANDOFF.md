READY

Where it stands on 31 December 2026: finished, played to its ending by bots, looked at twice from outside and fixed. The last small fixes were checked by the builder only.

# That Was Not a Lamp (game-32)

Something in this house is only pretending.

## Run it and test it

- Open `projects/game-32/game/index.html` in a browser.
- `node projects/game-32/test/check.mjs`: page rules, twelve evenings in the rules alone, damaged saves, one evening of hiding.

## Who has looked at it

- Its builder, from pictures and with bots in Node and in a browser. No person's notes yet.
- Gemini, first round, three reviewers (a player, one for the code, one for the look): 18 findings. Fixed: things cut off at the edges, a hint hand that pointed at a thing, a first look in a new room that was too short and too hard, no way out of an evening, the lamp in the mirror counting as a mistake, a hold that could outlive the finger, the storm running on while the game waits, and smaller ones. Not changed, on purpose: no title card (the game must open straight into play), and no separate hint for a laptop.
- Gemini, second round: the code faults of round one gone, the look mostly; 8 new or left over, all small. Fixed: things whose mirror image looks the same are no longer turned around (books, chair, pan and nine more), the dog helps again after each catch in the last round, a thing a room gets for good is announced, nothing appears past the edge, hiding poses stand clear of their neighbours, the row of biscuits stays clear of the house button on narrow phones, no magnifying glass in the hiding hint, the Reading shade says how to use it. Not changed: the buttons under the book, which measure as centred.
- After all fixes, browser bots with real touches or a mouse went from a new save through the last evening into hiding with the clock sped up, at 390 x 844 (faked edges, 50 above and 140 below) and 1280 x 800, and from a late save to the ending at 360 x 640. No page errors.
- Last check at 1280 x 800 and 1920 x 1080, every screen: the rooms, the house and the cards sat in the middle third of the window. Now `widen` pulls the furniture apart on wide windows (`WX` in the rules, `FX` for what is drawn behind the things), and cards, buttons and counters grow (`UI`). Phones look the same as before. Bots played to the ending again at 1280 x 800, 1920 x 1080, 390 x 844 and 360 x 640, all from late saves; the window was also resized during an evening.
- In a private copy of the feed, with `still: () => true`: 18 swipes up at 390 x 844 and at 360 x 640, in play, out of holds, on every card, while hiding and in the ending. All left, and nothing changed.
- 70 damaged saves in the browser after the fixes, 140 before: no page errors.
- In Node, 60 games each, time to the last evening: careless 43 to 48 minutes, average 36 to 38, skilled 28 to 31. The minutes are an estimate: how fast people notice things is a guess. Evenings that end in the dark: careless 1 to 7, average 0 to 1. Longest wait for something new: usually about 3 minutes, 5.4 at worst.
- It does learn. Somebody slow on the right gets 61% of the pretending on the right and 6% on the left; an even player gets 44% and 18%.
- With the processor slowed four times and no graphics card, a frame took 17 to 27 ms.

## What is still weak

- Never on a real phone and never by ear.
- How hard a change is to see was tuned with guesses, not with eyes.
- Hiding is easy for bots in the first ten evenings and hard after fifteen. A person will find it harder.
- A reload in the middle of an evening starts a new evening. Catches, finds and the book are kept.
- The keyboard can choose a room and follow, but catching needs a finger or a mouse.

## What must not change

- Nothing answers to up or down, and nothing scrolls. Everything is a tap, a hold or a sideways slide. `pointercancel` always lets go without doing anything.
- No written instructions before play. A drawn hand shows each move once.
- What it changed can always be seen and tapped, and never by colour alone. People and the dog may move; things may not.
- Its notes are true: they are read from the numbers it chooses with, and a torn page really sets that number back.
- The odds of a keepsake shown in the cupboard come from the same numbers as the rule.
- The lamp is a hint from the first evening: the mirror shows it with feet, the creature only ever draws a lamp, the portrait has an empty chair. Do not explain it early.
- The save key and `v: 1`; the order of `ROOMS`, `WAYS`, `KEEPS` and `SHADES`: saves refer to them by number.
- `fin`: 0 not ended, 1 the last card is still to be shown, 2 it was seen.
- No streaks, no goals that count days, nothing lost for staying away.

## Notes for moving it into the app

One HTML file: styles, markup, one script inside a single closed function.

1. **Rules** (between `/* SIM` and `/* END SIM */`): things, rooms, `options` (all it could do), `choose`, `learn`, `notes`, `night`, `step`, `tap`, `follow`, `repair`, and hiding (`hide`, `hstep`, `hgo`).
2. **Ink**: the pen, shading, every thing (`A`), the creature, the family, the rooms (`BG`).
3. **Sound**: `SND`, `music`.
4. **The page**: size, baked pictures, evening, hiding, last evening, house, touch, clock, cards.

- For the feed: `save()`, `pause()`, `resume()`, the flag `muted`, `setMute(v)`, `told()` (one line on how it is going). Sound button `#mute`.
- In the feed's `own.js`: `still: () => true`, `back: () => { if (!card && MODE !== 'house') held = true }` so that it waits for a touch, `rest: () => card ? 100 : 0`.
- Saved in `localStorage`: `that-was-not-a-lamp-1` (progress) and `that-was-not-a-lamp-options` (mute).
- `pause()` saves, stops the loop and suspends the sound. Timers in the game run on the loop, so they stop with it.
- Listeners on `window`: keydown, keyup, resize, pagehide. On `document`: visibilitychange. The rest sit on the game's own elements.
- Safe edges are read from `#probe` on every resize, and by CSS through `--st` and `--sb`.
