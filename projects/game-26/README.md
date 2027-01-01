# Stand Perfectly Still

Prank the guards, and never be seen moving.

**How it plays:** hold a guard to dress him up, let go before anybody looks, tap the King to show him. The longer you hold, the better it gets, and several at once are worth far more. Let go too late and you must tap to hold your pose.

Tap a watcher who looks the other way, and the trick beside him is his: those pictures fill a wall. Tap what flies by.

**In it:** 7 days of 3 scenes, 6 watchers with a rule each, 54 tricks, 16 pairs that go together, 8 fellow guards, 12 cards for up your sleeve, 20 dares, 8 coats, 8 hats for the King, a wall of 48 pictures, an ending, then 8 odd feasts and an hour as the Captain.

- The whole game is `game/index.html`: one file, no pictures, nothing to install, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, up to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also works on a laptop. Keys: 1 to 5 or the arrows and space to hold, Enter to show the King.
- Progress is saved in `localStorage`.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens on the game, already moving. A drawn hand shows each move once, without words.
- Nothing uses up or down. A swipe up or down leaves at once, whatever is happening.
- Everybody who can catch you warns you first. Being caught costs a few seconds and nothing else.
- The odds shown are the real ones. No real money, streaks, or loss for staying away.
