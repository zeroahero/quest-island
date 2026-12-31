NOT READY

Where it stands on 31 December 2026: finished by its builder and played to its ending by bots. Left to do: the outside review and its fixes.

# That Was Not a Lamp (game-32)

Something in this house is only pretending.

## Run it and test it

- Open `projects/game-32/game/index.html` in a browser.
- `node projects/game-32/test/check.mjs`: page rules, twelve evenings in the rules alone, damaged saves, one evening of hiding.

## Who has looked at it

- Only the builder: pictures of the screens, bots in Node and bots in a browser. No other reviewer, and no person's notes yet.
- Browser bots with real touches or a mouse went from a new save to the ending with the clock sped up: 390 x 844 and 360 x 640 with faked edges (50 above, 140 below), and 1280 x 800. 18 or 19 evenings, 254 to 260 catches, 3 to 5 reloads each, no page errors. Small repairs were made after those runs; the ending was played again after them only from a late save, at 360 x 640.
- In a private copy of the feed, with `still: () => true`: 18 swipes up at 390 x 844 and at 360 x 640, in play, out of holds, on every card, while hiding and in the ending. All left, and nothing changed.
- 140 damaged saves in the browser: no page errors.
- In Node, 60 games each, time to the last evening: careless 41 to 45 minutes, average 35 to 37, skilled 28 to 30. The minutes are an estimate: how fast people notice things is a guess. Evenings that end in the dark: careless 1 to 6, average 0 to 1. Longest wait for something new: usually about 3 minutes, 5.6 at worst.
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
