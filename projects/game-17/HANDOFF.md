NOT READY

# Cork and Key (game-17)

Wind-up toys duel in the attic at night.

**How it plays:** drag to run, stop or lift to aim and shoot. Shots bounce, and a line shows the bounce. Running uses up spring and standing still winds it. A second button works the trick you carry.

**In it:** poppers, tricks, springs and feet in four slots, arenas such as a chessboard, a train set and a dolls’ house, a ladder of rivals with boss toys, duels of two against two, small dares, an ending and a ladder after it.

## Where it stands on 31 December 2026

Playable from the first duel to the ending. The builder was stopped during last touches for small screens. The newest ones (shorter names for two pairs, a smaller hint on low screens) were not replayed.

## Who has looked at it

- Only the builder's bots. One browser bot save shows a full climb to the ending and its last scene at phone size: 106 duels, 70 won, 46 reloads, no page errors.
- Times to the ending and win rates for each kind of player are not written down anywhere, so measure them again.
- After the stop: the page opened, took drags and reloaded at 390 x 844 and 1280 x 800 with no page errors.

Nobody has played it on a real phone or listened to its sound. Gemini has been sent nothing yet.

## Left to do

1. Measure win rates and the time to the ending. In that one climb some rivals took four or five tries (Skittle, Plug, Nesta), so check that this is not a wall.
2. Play it through at 1280 x 800 and at 360 x 640.
3. Write README.md, test/check.mjs and the full counts, and take the staged pictures. None of them exist yet.

## Notes for whoever goes on

- `game/index.html` is one file: style, markup, one closed function. The rules are between `/* SIM` and `/* END SIM */` and run alone in Node.
- Saved by `save()` under the key in `SAVE`. The muted flag `mute` is kept in the same save.
- Look for `pause`, `resume` and `mute` near the end of the script, and write their use down here.
