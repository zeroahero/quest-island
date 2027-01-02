NOT READY

# The Coats Are on the Bed (game-70)

A calm matching game. A party, all the coats in one pile on the bed. Two with the same lining belong together. Finished to its ending. Reviewed once; what was found is mended and is being looked at again.

## Run it and test it
- Open `projects/game-70/game/index.html`. Nothing comes from the internet.
- `node projects/game-70/test/check.mjs` (about half a minute): the page's rules, and all 80 piles and 20 fresh ones finished by the rules alone, once with the lamp and once by blind play with shaking. Undo is checked to be exact.

## The rules
- A coat can be taken when nothing lies on it, no scarf of its holds it, and the cat isn't on it. What lies on what is worked out from the coats' drawn outlines; layouts stay away from overlaps too small to see.
- Every pile is laid from a way to finish it. Most linings come twice, some four times: that is where a wrong pair can lead to a dead end. Then the game says so. Undo is free, shaking lays what is left afresh, and that can be finished again.
- The lamp only shows a pair from a real way to the end. When there is none left it says so.
- No help on a pile (lamp or shaking) gives a brass button, otherwise a plain one. Nothing else depends on it.
- A party opens after the one before, or after five of its piles.

## Who has looked at it
- A bot with real touches or clicks and a sped-up clock played all 80 piles and the ending, in four parts side by side (390 x 844, and the last part at 360 x 640; 50 points taken at the top, 140 at the bottom in three of them), and piles 73 to 80 with the ending again at 1366 x 768. 41 reloads and 57 swipes in the first round: nothing was lost and no swipe did anything. No page errors.
- In a copy of the feed: its own tests at four sizes, "plays itself" on phone and desk, and 48 real swipes up at 390 x 844 and 360 x 640 (in play, with a coat lifted, with coats flying, in every page of the book, on the card at the end). All left at once, and everything stood as it was.
- Pictures looked at: 360 x 640 (also in grey), 390 x 844, 738 x 870, 1280 x 800, 1366 x 768.
- Not done: no real phone, and nobody has listened to the sound.

- After the first review (20 findings, nearly all real): a pile could break when a hat or glove got a scarf; damaged saves could stop the start; a swipe while it plays itself ended that and saved. These and the smaller ones are mended, each tried in the real page with touches or keys. Then again: every pile by the rules, piles 1 to 15, 25 to 38, 49 to 63 and 71 to 80 with the ending in the real page (390, 360, 1280 and 1366 wide), the feed's own tests at four sizes, "plays itself", and 24 real swipes. No faults.
- Not seen here: that a button's first tap after a swipe does nothing. It could not be made to happen with real touches, but buttons now act when the finger leaves, without waiting for the browser's click.
- After the second review (the look was found right, and the first round's code faults mended; 7 new things): a mouse let go over a button during the show could stop all taps on the bed; a long drag on a button or behind the book still counted; the first pile now comes back whole when somebody takes over from the show; the book's tabs stay in one place; the first press on the lamp or the shaking only tells what it does and costs; shaking fits the pile to a screen that has been turned. Each tried in the real page, then all tests again, no faults.
- Left as it is: turning the screen does not lay the pile afresh by itself, because that would take Undo and the player's place away. Coats are small until the bed is shaken or the pile is done.
- Left as it is: no title on the first screen. The feed shows the name.

## How long it is
About 2,750 coats in 80 piles. At an estimated 1.5 seconds a coat that is about 70 minutes, or about 50 for somebody who opens each party after five piles. Nobody has timed it with people. Somebody who takes pairs without thinking gets stuck once in about one pile in three.

## What is weak
- At 360 x 640 with Claude's box over the bottom, the fullest piles have coats about 65 points wide. The linings can still be told apart, in grey too, but it is small.
- A tap takes the coat on top. Where the cat lies over the edge of a neighbour, a tap there is the cat's.

## Close to what, and what is not shared
Closest to tile matching by pairs. Shared: pairs, and things that lie on top of each other. Not shared: no tiles, no signs or suits, no rule about free sides, no tray, no cards, no score, no clock. Loose coats at any angle, partners that differ in everything but the lining, families of three, and the cat, the dog, the scarves, the face-down coats and the ship are its own.

## What must not change
Taps only. A press shows at once and counts when the finger leaves without a swipe. Saved piles keep their places. Two linings of the same family (third word in `LADDER`) never lie in one pile.

## For the feed
- One closed script. Save key `coats-on-the-bed-1`, v:1, with the pile in it.
- `save()`, `pause()`, `resume()`, flag `muted`, sound button `#mute`, `story()` gives a line on how it is going, `bookOpen` is true behind the book. `still:()=>true` is safe.
- It plays itself until the first press: `demoStart()` puts the real save aside, `demoEnd()` brings it back. Its own loop does the tapping. `own.js` and `own.json` are written and tried out, ready to be added.
