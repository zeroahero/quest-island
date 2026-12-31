# Honey from a Tax Office

Bees that visit anything that hums.

**How it plays:** hold on something that hums and the swarm settles there; slide sideways to move on; let go and it comes home heavy. At home, put two or three hums side by side in the comb: neighbours mix into a honey, and somebody in town needs exactly that one. Keys: left and right, Space (home), M (sound), Enter.

**In it:** 7 parts of town with a rule each, 45 things that hum, 25 honeys, 20 townspeople with a small story, 20 bees with a talent and a bad habit, 6 very large visitors, a silent house, an ending and seasons after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
