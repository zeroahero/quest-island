# Adding a game

One folder here is one game. There is no list to change anywhere: `node build.mjs` looks in `games/`, and the feed, the
favorites, the tests and what Claude is told all come from each folder's `game.json`.

1. Make a folder, for example `games/bubbles/`.
2. Put in `game.json`, the page, the style, the code and a peek picture (a JPEG, upright, about 25 KB).
3. Keep every licence the game needs in the folder, and a short `notes.md` for the next person.
4. Run `node build.mjs`, then `node tests/feed.mjs`, and swipe to it.

## game.json

| Field | What it is |
| --- | --- |
| `id` | Small letters, numbers and dashes. Never change it: saves use it |
| `name`, `about` | The name people see, and one short line about it (about 40 letters). Both lie over the picture, bottom left |
| `order` | Its place in the feed, counting up |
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

Extra, if it helps: `still()` is true when there is nothing to drag, so a flick anywhere changes games. `size()` says the screen
changed. `tell()` gives Claude a line on how it is going. `hear({text})` shows Claude's answer.

The game can call `host.ready()`, `host.share()` (what `tell()` says has changed) and `host.sound(on)`.

## Rules

- Nothing from the internet, no `eval`, workers or frames: Claude's app does not allow them.
- Fill the whole screen with the picture, behind Claude's box too. Only what must be read or tapped keeps clear: leave `var(--sb)`
  free at the bottom, plus 46 px for the swipe that calls the names, and `var(--st)` at the top.
- Don't draw your own title or play button: the feed does. While its names show, the game's box has the class `named`. Hide low words
  then, with `:host(.shell.named)`. Before the first play it has the class `covered`.
- Don't write lines that pretend to be Claude.
- Tests of its own go in `test.mjs`. See `games/snipe/test.mjs`.
