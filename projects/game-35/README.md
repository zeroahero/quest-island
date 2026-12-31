# One Claw on the Wheel

A crab, a ferry, and only one claw.

**How it plays:** you steer a small ferry with one claw. Touch a thing and the claw holds it: slide sideways to turn the wheel or move something along the sill, hold to press the horn or the pump. One thing at a time, so everything else has to wait, unless a sandwich is stuck in the wheel.

**In it:** 8 crossings, each with a rule of its own; 32 trips of about a minute; 30 things for the wheelhouse, most with a second job nobody mentions; 24 such odd uses to find; 20 passengers who help or don't; 18 kinds of dare; a wheelhouse you arrange yourself; an ending you choose, and trips drawn from a hat after it.

The passengers and the boat you race are all played by the computer.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- Made for a phone held upright. On a laptop use the mouse, or the left and right keys (A and D) to steer, space for the horn, P for the pump and Escape for a rest.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and run alone in Node.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- One thumb is one claw. Nothing ever needs two.
- The page opens on a trip. The first trip cannot be lost. A drawn hand shows each new move once, without words, and time slows until it has been done.
- Nothing goes up or down. Lists are pages with buttons. A stroke up or down belongs to the feed, and what its first touch did is taken back.
- Trouble comes one piece at a time and can be seen before it arrives.
- Sinking is slow and polite. Everybody can swim, and it still pays a few shells.
- Lost things turn up by chance, with the real odds shown and never three trips without one.
- A trip ends cleanly and the next never starts by itself.
