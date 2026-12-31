# Something Went Creak

The noises of an old house argue all night.

**How it plays:** two noises face each other. Tap one of three things yours can do; each costs breath. Tap the noise itself to breathe, or hold it to breathe deeply while it stands there bare. What the other will do is drawn before you choose. When it is over, hold while it sounds and let go while it is still, and it comes along.

**In it:** 7 parts of the house with a rule each, 41 meetings, 32 noises, 61 things to do, 20 quirks, 14 people and animals, meetings in pairs, an ending, and the neighbours' houses after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also fills a laptop window, with a mouse or the keyboard.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`
