READY

Where it stands on 31 December 2026: finished, tested to its ending, reviewed from outside twice, and fixed. Nothing is left to do but a person's own look on a real phone.

# Exit, Pursued by a Rook (game-20)

## Run it and test it

- Open `projects/game-20/game/index.html`. Nothing to install.
- Quick check: `node projects/game-20/test/check.mjs` (every small position has exactly one answer, and whole fights are played with the rules alone).
- Then by hand: a fresh start at 390 x 844 and at 1280 x 800, a reload in the middle of a scene, the sound button.

## Who has looked at it

The builder, with bots and pictures, and three Gemini reviewers (one played, one looked, one read all the code): 22 findings, nearly all real, all answered. The same reviewers checked the fixes and found 4 smaller things, fixed since and checked by the builder alone. No person and no real phone yet, and nobody has heard the sound.

- Browser bots played from a new save to the ending through the page's own touch handlers (events made in the page, clock sped up), with reloads, counting five seconds of thought for each move. Final build: 390 x 844 in 44 minutes with 1 loss, 360 x 640 in 44 minutes with 1 loss, 1280 x 800 in 54 minutes with 3 losses. No page errors. They know the best move 19 times in 20, so people will need longer.
- Computer windows: every screen clicked through with a mouse at 1280 x 800 and 1920 x 1080, also looked at in 1366 x 768 and 2560 x 1440, and played in a copy of the feed at 1920 x 1080. In a window larger than 1280 x 800 the stage, menus and cards all grow together (`Z` in `size()`, set on `#all`). On phones and at 1280 x 800 every element sits in exactly the same place as before.
- Rules in Node, eight seconds a move: average player 71 to 84 minutes, 0 to 2 losses. Skilled 62 to 66, 0 to 1. Careless 92 to 115, 4 to 5.
- About 430 praised moves were checked with a deeper search: none was praised wrongly.
- In a throwaway copy of the real feed, with real touches at 390 x 844 and 360 x 640: a swipe up left at once from play, with somebody picked, from a lit square (nobody moved), from the bench, the playbill and its tabs, a result, its button, and every page of the ending.
- Random tapping, damaged and old saves, blocked storage, reduced motion, and faked edges of 50 and 140 pixels were tried.
- With the processor slowed four times, the script of a frame took 4 ms at worst. Drawing on a real phone is unproven.

## What is still weak

- Sound was written, never listened to.
- Ten to fifteen fights are long for a slow player. The longest are "He has a second hat", "Damp costumes" and "Tough crowd". Smaller casts in `SHOW` shorten them.
- The new actors' moves are shown by the squares that light up and by a drawn hand, not by words. The Cast tab says them in one line. Nobody has tried whether that is enough for the Understudy and the Agent.
- After a reload only the last twelve moves of a fight can be taken back, and a small position starts again.

## What must not change

- The save key and `v: 1`; the letters in `LET`, the numbers of the actors, the order of `SHOW`, and the ids of dresses and hats. Saves refer to them.
- `make()` stays the only thing that changes a position, and `legal()` the only list of what is allowed: the lights, the rivals, the hints and the praise all read them.
- Praise goes through `judge()`.
- The odds text reads `ODDS`, the number `thrown()` uses.
- No up or down moves and no scrolling panels, or the feed can no longer be left from anywhere.
- No real money, streaks, clocks, loss for staying away, or faked near misses.

## Notes for moving it into the app

One HTML file: styles, markup, one script in one closed function. Nothing global.

**Script, in order:** rules (`setup`, `gen`, `make`, `legal`, `stage`) · thinking (`think` works in small pieces, `pick` is a rival's style, `judge`) · the small positions (`PUZ`) · scenes and evenings (`SHOW`, `evening`, `yours`, `theirs`, `undo`, `verdict`) · drawing (`ART`, `figure`, scenery, cast, effects) · sound (`SFX`, `band`) · saving and words (`mend`, `freeze`, `thaw`) · an evening on the screen (`begin`, `turn`, input, `act`, `show`, `reply`) · results, playbill, ending · the loop (`frame`, `tick`).

**For the feed:** `keep()` saves, and first writes down the result of a scene that has just ended. `pause()`, `resume()`, `setMute(true or false)`, `muted()`, and `told()` gives one line on how it is going. The sound button is `#snd`. Panels are in `#sheet`, the ending's words in `#card`, the bench in `#bench`.

The `own.js` that was tried:

```js
Page.own({save:keep,button:'#snd',muted,mute:()=>setMute(!meta.mute),still:()=>true,rest:()=>mode==='menu'?100:0,tell:told});
```

with `"uses": ["keep","setMute","muted","mode","told"]`.

**Swipes:** `still:()=>true`, so a flick up or down changes games at any moment. A touch lets go by itself after 8 px up or down within its first 250 ms, and on `pointercancel`. An actor who is held longer, or pulled sideways, can be dragged to a lit square. `letGo()` puts back what its first touch did. Moves happen when the finger lifts.

**The strip at the bottom:** outside the feed the game keeps 46 px free above the safe area. With `data-feed` on the page it doesn't, because the feed's safe area already counts them.

**Saving:** `localStorage` key `pursued-by-a-rook-1`, one object with `v: 1`, sound choice included, and the scene in progress. Saved after every move and choice, when hidden and on page close.

**What must stop:** `pause()` saves, cancels the one `requestAnimationFrame` and suspends the audio context `AC`. There are no timers: everything waits on the game's own clock in `tick`. Listeners on `window`: keydown, resize, pagehide; on `document`: visibilitychange, which calls `pause()` and `resume()` itself.

**Assumes the window:** `size()` reads `innerWidth` and `innerHeight`, and the edges from `#probe`. Arrows, Enter, space, Z, H, Backspace and Escape are taken while the game is in front.
