READY

Where it stands on 31 December 2026: finished, tested to its ending, and reviewed from outside twice. The fixes from the second review have been tested by the builder only.

# Stand Perfectly Still (game-26)

Prank the guards, and never be seen moving.

**How it plays:** hold a guard to dress him up, let go before anybody looks, tap the King to show him. Several at once are worth far more.

**In it:** 7 days of 3 scenes, 6 watchers, 45 tricks, 16 pairs, 8 fellow guards, 12 sleeve cards, 20 dares, 8 coats, an ending, feast days, an hour as the Captain.

## Run it and test it

- Open `projects/game-26/game/index.html` in a browser.
- Quick check: `node projects/game-26/test/check.mjs`. It also plays the rules to the ending in Node.
- Then by hand: a fresh start at 390 x 844 and 1280 x 800, a reload in the middle, the sound button.

## Who has looked at it

- The builder's bots in Node, whole games: about 27 minutes to the ending for a skilled player, 37 for an average one, 60 for a careless one. That is play only; reading cards comes on top.
- The builder's browser bot, with real touches or a mouse and the clock sped up: at 390 x 844 it played the whole game from a new save to the last card of the ending in one go, with 7 reloads that lost nothing, and 3 scenes it had to repeat. After the second review it played two thirds of the game again on a phone-sized screen, and the last day and the ending at 1280 x 800. At 1280 x 800 it had played the last day and the ending before, and at 360 x 640 most scenes from the third day on, not the ending. No page errors.
- A real finger swiping up or down in the middle of play, of a pose, in five menus, on the ending and its cards: it let go at once and nothing changed.
- In a trial copy of the feed: the feed's own six tests for a game passed (phone, small, foldable, sound and saves, wandering about), with `still:()=>true`.
- By script: blocked storage, damaged saves, less movement, keys, pause and resume, fourteen feast days, the Captain's hour.
- Pictures of every day, menu and trick at 390 x 844, and most at 360 x 640 and 1280 x 800.
- First outside review, by three Gemini reviewers (one played, one read the code, one looked): 23 findings. Fixed: a sleeve card won was lost by a reload or by Again; the first tap as the Captain counted as a mistake; the Ambassador lifted his telescope again without a warning; sleeve cards could be swapped in the middle of a scene; the painter saw in the dark; a swipe did not stop the clock on duty; Space went on after leaving the page; the sound button kept the keyboard; a short tap on a guard showed nothing; hearts within reach were grey; and the warnings, the hand, the taking of a trick and the cards read better.
- Second outside review: the code reviewer found all of its faults gone and nothing new. Eight smaller findings came from the other two. Changed since: a quick flick up or down lets go in the middle of a long hold too (a slow drift still holds); the hand for "tap" no longer looks like the one for "hold", and holding the King works as well; Escape goes back to the scene; on a wide screen the row stands behind a ledge, so nothing is cut off.
- Reported twice, not found: a held key that stays held after leaving the page. The reviewers' browser sends no event when another tab opens. With the events real browsers send, it lets go.
- Left on purpose: gaps in the ceiling grow with the days (it is a house of cards, and the ending needs it); tall tricks run off the bottom upside down on a phone.
- No person has played it.

## What is still weak or not known

- Never on a real phone, and nobody has heard the sound.
- A picture took about 10 ms without graphics help. Phones are not measured. It lowers its sharpness by itself when frames are slow.
- The Ambassador's circle is the hardest thing for a careless player (about 6 catches in a scene).
- The Clock Hall is easy for a skilled player.

## What must not change

- The save keys, `v: 1`, the ids of guards and sleeve cards, and the order of scenes, tricks, pairs, dares and coats: saves refer to them.
- `fin` is set only on the last card of the ending. A save with `open: 21` and no `fin` plays the ending at the next opening.
- The odds in the book come from `ODDS`. Change text and numbers together.
- Everybody who can catch you warns first. The music stops while anybody looks.
- The computer plays the guards, and the game says so.

## Notes for moving it into the app

One closed function. In order: rules (`/* SIM` to `/* END SIM */`: `begin`, `step`, `press`, `slide`, `release`, `drop`, `show`, `finish`), drawing tools, tricks (`TR`), watchers and places, sound (`SND`, `music`), state, input and loop, panels.

| What the feed needs | Name |
| --- | --- |
| Save | `save()` |
| Put away, bring back | `pause()`, `resume()` (loop and sound; `pause` saves first) |
| Silent or not | `muted`; change it with `setMute(true or false)` |
| Sound button | `#snd` |
| A flick may change games | Always and everywhere: `still:()=>true` |
| How it is going | `meta.open` (scenes done, of 21), `meta.hearts`, `meta.fin`, `DAYS` |

Saved under `stand-perfectly-still-1` and `stand-perfectly-still-options`.
