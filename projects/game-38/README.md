# The War of the Top Bunk

Two bunk beds, one teddy, steps on the stairs.

**How it plays:** tap a feather to gather it, tap a card, tap where it goes. Cushions make a bridge that both sides may walk on. Cousins run across by themselves, take something and run back. When the steps on the stairs come near, tap your own bed and everybody runs home and lies still: whoever is out when the door opens is carried to bed. Three things stolen, the third of them Teddy, wins the night.

**In it:** 28 nights in 7 rooms that each change the game, 10 cousins who always do what they always do, 18 other things for your hand (cushions among them), a patch for every one of the 28, 8 leaders in the other bed with habits, 10 kinds of small dare, 20 finds from under the bed, an ending, and nights with hands drawn at random after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; on a computer the room and every menu fill the window. Keys: 1 to 4 (cards), arrows and Space (place), F (feather), B (everybody to bed), M (sound), Enter, Esc.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens straight onto a night with one step of the bridge missing. A drawn hand shows each new move once it is needed. No instructions.
- Only taps, so a swipe can always leave. A tap that turns out to be a swipe is taken back.
- The other bed is played by the computer. It pays the same prices, gets the same feathers and follows the same rules.
- After a lost night the other side is a little sleepier, and the game says so.
- Whoever is stolen from gets six feathers, so a bad start can be turned round.
- No real money, no streaks, no faked near misses. Pillows and tickling only: whoever is beaten falls asleep and is tucked in.
