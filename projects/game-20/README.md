# Exit, Pursued by a Rook

Small chess, big theatre, on a paper stage.

**How it plays:** tap an actor and the squares it can reach light up; tap one and it goes. Catch the rival Lead. Truly clever moves stop the show: a double threat brings the brass, a good sacrifice brings the spotlight, and a win brings the house down.

**In it:** 18 paper actors, 11 of them with moves chess never had; 6 theatres with a stage that joins in (trapdoors, waves, a turntable, fog, tomatoes); 36 scenes: fights, auditions, one-answer posters, last stands and ways out; 7 rival directors, each with a style; an opening night in three acts; an ending; and a tour that goes on with drawn casts.

The rivals are played by the computer.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- It opens in play. Only taps are used, and a slide sideways to turn a page. Nothing goes up or down.
- Laptop: the mouse, or arrows and Enter, Z to take a move back, H to ask the prompter, Escape for the playbill.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and run alone in Node.
- Progress is saved in `localStorage`, the scene in progress included.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- The first tap plays and can't go wrong. A drawn hand shows a new move once, without words.
- Praise is proved: the same search that plays the rivals checks each fork, pin, sacrifice and mate before the lights go up.
- Danger is drawn: rivals lean toward what they can take, and a square where you could be taken carries a small warning sign.
- Taking a move back and asking the prompter are free. Each loss in a row makes the rival more careless, and the game says so.
- Thrown hats have a guarantee, and the odds shown are the ones used.
- No real money, streaks, clocks, or loss for staying away.
