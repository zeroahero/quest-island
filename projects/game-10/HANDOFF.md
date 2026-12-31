READY

# The Turnip Trick (game-10)

A garden party where one guest is turning everyone into turnips.

**How it plays:** each round gives you a secret role. Guests watch, hide and point at the culprit; the warden catches the trickster; the trickster turns guests into silly objects while nobody is looking. A round lasts up to about 80 seconds, and everyone else is a computer character.

**In it:** 8 maps and a finale map, 3 roles, 10 twists, 6 knacks, 6 famous tricksters, 119 looks, 24 seals, 24 awards, a final party in three stages and new seasons.

## Run it and test it

- Open `projects/game-10/game/index.html` in a browser. Nothing to install, and nothing comes from the internet.
- Quick check: `node projects/game-10/test/check.mjs`
- Then play it by hand: a fresh start on a phone size (390 x 844) and on a laptop (1280 x 800), a reload in the middle, and the sound button.

## Who has looked at it

- Gemini, three rounds with three reviewers each: one read the code, one played it, one judged how it looks. Round 1 brought 25 findings, all fixed. Round 2 brought one, also fixed. Round 3 looked at this exact version and brought none.
- The builder's bot played 36 rounds from a new save through the final party's win, a new season and an erase, with every panel opened and seven reloads. It found nothing.
- The final version also had a short hand-driven play on a phone size, with a reload.
- The reviewers themselves did not reach the later maps, the final party or a crowd of names; the builder looked at those.

Nobody has played it on a real phone or listened to its sound yet. Please do both before it goes live.

## What is still weak or broken

- Never tried on a real phone, by a person or by ear.
- Win rates come from simulated players. Map balance was checked at about 60 rounds per map and role before later small changes.
- A reload in the middle of a round drops that round.
- The gap between levels grows to about 10 minutes late on, though other rewards continue.

## What must not change

- The save key, `v: 1`, the ids of maps, looks, twists, knacks, famous tricksters and awards, and the order of `GOALS`: saves refer to them.
- Role odds and hatbox odds shown are the real ones, with their guarantees. Change text and numbers together.
- The first round waits for the player's first move, and no round starts by itself.
- What a player can see stays the same on every screen size: `viewOf` in the rules, not the window, decides it.
- In the finale the new trickster must never hold the only horn.
- A warden's win and seal need a catch; the words on the results screen say so.
- Say that the others are computer characters. No real money, daily streaks, goals that count time played, loss for staying away, or faked near misses.

## Notes for moving it into the app

The app allows no frames, so where a note below suggests an iframe, keep the ids and styles inside the game's own element instead. The game does not have the `window.Game` interface of `games/README.md` yet.

One HTML file: styles, markup, then one script inside a single block, so nothing is global. No libraries, images or network.

## Layout of the script, in order
1. **Rules**, up to `/* END SIM */`. No drawing or page access; runs alone in Node. `MAPS`, `T`, `EVEN` and the tables hold the tuning. `fresh(options)` starts a round, `step(s, x, y, dt)` advances it, `act(s, j)` is the one action button, `verdict(s)` says how it went. `s.ev` is the list of events the page turns into effects, and it must be emptied. Progress is here too: `newSave`, `cleanSave`, `addRound`, `openBox`, `roleOdds`, `planRound`.
2. **Drawing**: `critter`, `hat`, `form`, `bubble`, `mark`, `dance`; then places: `paintMap` (one cached picture per map), `miniMap`, `garden` (the sides on a wide screen).
3. **Save and sound**: `load`, `save`, `audio`, `tone`, `hiss`, `SFX`, and the waltz.
4. **Words, stage and size**: `SAY`, `size`, `fit`, `aim` (camera), `bars`, `placeBanner`.
5. **Round control**: `startRound`, `hud`, `teach`, `handle` (one branch per event), `ending`.
6. **The picture and loop**: `draw`, `scene` (the porch), `tick`, `frame(now)`.
7. **Screens**: `show`, `home`, `results`, `looks`, `book`, `goals`, `settings`; the `DO` table maps each `data-a` button to its action. Then input and `boot`.

## Saving (localStorage, always in try/catch)
- `turnip-trick-save`: everything, with `v: 1`. There is no second key.
- Saved after each round, each purchase or choice, and when the page is hidden. A round in progress is not saved. The game also works with storage blocked.

## What must stop when the game is put away
There is no stop function yet; one has to be added. Call `pause()` (it only acts during a round) and `save()` first, then:
- `requestAnimationFrame(frame)`: re-asks for itself for ever. Keep its id and cancel it.
- `setInterval` for the waltz, every 110 ms. Keep its id and clear it.
- Short `setTimeout`s: the map vote (about 1.5 s, then it starts the round), the hatbox lid, and reward sounds. Clear the vote's (`votes.t`) and set `votes = null`, or a round begins out of sight. `countUp` also asks for frames for under a second.
- Listeners on `window`: pointerdown (capture), keydown, keyup, blur, resize. On `document`: visibilitychange. All others sit on the game's own elements and go with them.
- The audio context `AC`: `AC.suspend()` to pause, `AC.close()` to end.
- Arrow keys, WASD, space, E, P and Escape are used. Limit them to the game.

## Sound on and off in code
- Set `v.mute`, set `out.gain.value` to 0 or 0.5 if `out` exists, then call `save()` and `muteIcon()`. That also writes the player's own choice, so for a temporary silence use `AC.suspend()` and `AC.resume()`.
- `audio()` creates the context on the first touch or key. `AC` is null until then, and all sounds are skipped while it isn't running.

## Assumes the full window

- **31 Dec 2026: on a computer the game fills the whole window.** The old strip in the middle with scenery beside it is gone (any line below that still says so is out of date). When the window is wider than a phone, the picture is as wide as the window, play stays centred with its places carried on to both sides, and panels keep a comfortable width. Phones are unchanged.
- `size()`, `fit()` and `home()` read `innerWidth`/`innerHeight`. Swap them for the host element's size.
- `#side`, the garden beside the play area, is `position: fixed` and fills the window.
- `size()` sets `--w` on the root element. Styles target `html, body`, bare tags (`button`, `nav`, `h1` to `h3`, `p`, `small`) and plain ids (`c`, `hud`, `row`, `ui`, `act`, `need` and others), which may clash. `$` is `getElementById`. Scope them all under the game's own element.
- The view is always 400 units wide (`vw`); height follows the shape. Media queries use the window's height.
- Safe-area insets are used at the top and bottom.
