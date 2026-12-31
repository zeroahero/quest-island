# Mind Your Own Floor

Two mosaic floors at war. Send geese.

**How it plays:** tap floor that isn't yours and your animals go there and turn it over, stone by stone. Tap your own floor and choose what to build. Fountains pay for everything, land pays a little, houses fill with animals. Geese chase dogs, dogs chase foxes, foxes chase geese. Flatten the neighbour's home, or have more floor when the sun comes up. Tap a kind of animal at the bottom and only that kind listens.

**In it:** 22 nights of about two minutes in 8 houses that each change the game (a flood, darkness, gates, two homes, weeds, an earthquake), 8 neighbours, 9 kinds of animal, 4 other buildings, 6 tools, a golden improvement for all 19, 7 kinds of small dare, one picture that all the floors make together, an ending, and floors drawn at random after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- On a phone your home is at the bottom. In a wide window the board turns, your home is on the left, and it fills the window. Keys: arrows and Space, 1 to 9 (what is shown), T (tool), P (pause), M (sound), Enter, Esc.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens straight onto a night. A drawn hand shows each new move once it is needed. No instructions.
- Only taps, so a swipe can always leave. A tap that turns out to be a swipe is taken back.
- The neighbour is played by the computer. It pays the same prices and gets the same income, and every floor is the same from both ends, apart from the Twins and their two homes.
- After a lost night the neighbour is a little slower, and the game says so.
- Something too dear can be ordered: it is built as soon as there are stones enough.
- No real money, no streaks, no luck in what you win. Whoever loses falls into loose stones.
