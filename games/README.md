# Adding a game

One folder here is one game. There is no list you have to change: `node build.mjs` looks in `games/`, and the feed, the
favorites, the tests and what Claude is told all come from each folder's `game.json`. Where a game comes up in the feed is not written in the game: it is in `feed/order.json`, a list of ids. A game that isn't in it comes last.

1. Make a folder, for example `games/bubbles/`.
2. Put in `game.json`, the page, the style, the code and a peek picture (a JPEG, upright, about 25 KB).
3. Keep every licence the game needs in the folder, and a short `notes.md` for the next person.
4. Run `node build.mjs`, then `npm test`, and swipe to it. `tests/every.mjs` plays every game it finds.
5. Run `node games/readmes.mjs`. It writes the README in the game's folder and [the list of all games](INDEX.md). Don't change those by hand.

## game.json

| Field | What it is |
| --- | --- |
| `id` | Small letters, numbers and dashes. Never change it: saves use it |
| `name`, `about` | The name people see, and one short line about it (about 40 letters). Both lie over the picture, bottom left |
| `peek` | The picture shown until the game is there |
| `color` | The color behind the picture |
| `page`, `style`, `scripts` | The game's HTML (no `<html>` or `<body>`), its CSS (`:host` is the whole screen) and its code, in order |
| `card` | What Claude needs to know: what the game is and how it is played |
| `heavy` | `true` for 3D. Two heavy games are never kept at once |
| `home` | Only for the little room: where its own files are |

## What the game does

The code ends with `window.Game = {…}`. The feed calls:

| Signal | When |
| --- | --- |
| `start(host)` | Once, at the start. Draw the first screen, then call `host.ready()` |
| `play()` | They tapped the play button, or "Keep playing" after coming back |
| `pause()`, `resume()` | It went out of sight, or came back. Clocks, timers, frames and music are stopped for you |
| `sound(on)` | The one sound switch for all games. On until somebody turns it off |
| `save()` | Just before every pause. `localStorage` is the game's own drawer |
| `stop()` | It is being taken out. Let go of everything |

Extra, if it helps: `quick` is true for a game played to a beat, so a touch in the strip just above Claude's box counts at once. `still()` is true when there is nothing to drag, so a flick anywhere changes games. A game played by holding can say it too: once a finger has rested a quarter of a second a drifting thumb stays the game's, and only a quick flick straight from the rest leaves. Once a finger has slid, it is the game's until it is lifted. `size()` says the screen
changed. `tell()` gives Claude a line on how it is going. `hear({text})` shows Claude's answer.

The game can call `host.ready()`, `host.share()` (what `tell()` says has changed) and `host.sound(on)`.

## A finished one-file game: `bring.mjs`

A game made as a page of its own (`projects/game-N/game/index.html` on the branch `game-N`) is not copied by hand. This does it, and does it again for every newer copy:

```
node games/bring.mjs 3 --new wickling-hollow     only the first time: a first draft of own.json and own.js, to finish by hand
node games/bring.mjs 3                           about 5 seconds, the peek picture included
node build.mjs && npm test
node games/readmes.mjs                           its page and the list of all games
```

It needs a `HANDOFF.md` that starts with READY. To look at one before that: `node games/bring.mjs 3 --trial --to /some/folder`, then
`MORE=/some/folder node tests/every.mjs wickling-hollow-phone`. Without a name, `tests/every.mjs` lists all the names. `--file PATH` takes a page on this computer.

| File | Who writes it |
| --- | --- |
| `own.json` | You. The fields of `game.json` above, and `from` (the branch), `uses` (the names in the game that `own.js` needs), and `clear` if needed |
| `own.js` | You. What the feed needs to know: how to save, where the sound button is, when a flick anywhere may change games. The list is at the top of `shared/page.js` |
| `own.css` | You, only if something has to look different here |
| `game.json`, `page.html`, `style.css`, `game.js`, `peek.jpg` | `bring.mjs`, every time. Never by hand |

A folder with only the own files is a game that is still being made. It is not in the feed until `bring.mjs` has written its `game.json`.

`shared/page.js` lets the page think it is still a page: `body`, `:root`, `innerWidth` and `innerHeight`, `vh`, size rules in the style, and listeners on the window.
Its `env(safe-area-inset-…)` become the space Claude covers, plus the 46 px for the swipe. What `bring.mjs` can't translate stops it, with the reason.

- `patches` in `own.json`: small repairs, `{"find": "…", "put": "…", "why": "…"}`, for a fault the game's own chat hasn't mended yet. `find` must be in the game exactly once.
  If it isn't, the patch is left out, the game comes in without it, and `bring.mjs` says so with `!!`.
- `clear`: a picture with things to touch at its very bottom must end above Claude's box: `"bottom"`, or `"both"` to begin under the top buttons as well. The rest of the screen
  is filled by drawing the picture's edge onwards. Leave it out for a picture that can just go on behind the box.
- `rest()` in `own.js` keeps a phone cool: behind an open menu it returns 100 (or 48 where something small still moves), and the game is drawn that rarely until somebody touches it.
  A game that draws less sharply on a slow phone must not count those frames: `Page.resting` tells it.
- Before the first play, and under the names, everything but the picture is hidden by itself.
- The game can tell that it is here: `document.documentElement.dataset.feed` is then not `undefined`. It should leave out its own title there.

## A game plays itself

Until the first press a game plays itself, so somebody who swipes to it sees at once what it is. Nothing of it counts. `own.js` says how, with `show`. See `games/after-you-duck/own.js`.

| `show` | |
| --- | --- |
| `start()` | Put the real save aside (`kept=M;M=fresh()`), then begin a good-looking piece of play. No menu, no title, no card, no "how to play" |
| `step()` | Twenty times a second: be the player. Steer with the game's own functions and variables. Play well enough to look good and never lose. When a run ends, or any card or menu comes up, begin again at once |
| `end()` | The first press. Let go of everything that was held and put the real save back. Somebody new goes on from the picture on screen, with points and prizes at nothing and a few safe seconds. Anybody who played before is back where they left off, as the game does when it opens |

- What the game saves meanwhile goes into a drawer that is thrown away, and it makes no sound: `shared/page.js` sees to both. What it keeps in variables is yours to put back: copy whatever `start()` changes.
- `Page.showing` is true meanwhile. With "reduce motion" on the device a game stands still, as before.
- Something nice happens within 3 seconds, and again every few seconds. It never repeats the same five seconds over and over.
- Names that `show` uses from the game go into `uses` in `own.json`, so that `bring.mjs` notices when one is gone.
- After a change: `node games/own.mjs wet-paint`, then `SHOTS=/some/folder node tests/show.mjs wet-paint` and look at the pictures. `LONG=60` watches it for a minute.

## Rules

- Nothing from the internet, no `eval`, workers or frames: Claude's app does not allow them.
- Fill the whole screen with the picture, behind Claude's box too. Only what must be read or tapped keeps clear: leave `var(--sb)`
  free at the bottom, plus 46 px for the swipe that calls the names, and `var(--st)` at the top.
- On a computer the picture fills the window from side to side, never a phone-shaped strip in the middle. Play may stay centred; its place goes on to both sides, and cards keep a
  comfortable width. A phone's picture stays as it is. The `-desk` case in `tests/every.mjs` checks it, and somebody clicks through every menu at 1366x768 and 1920x1080 before it goes live.
- Don't draw your own title or play button: the feed does. While its names show, the game's box has the class `named`. Hide low words
  then, with `:host(.shell.named)`. Before the first play it has the class `covered`.
- Don't write lines that pretend to be Claude.
- Tests of its own go in `test.mjs`. See `games/snipe/test.mjs`.
