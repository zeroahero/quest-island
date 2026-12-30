# The little room

A cosy talking game you play inside Claude. You tap through doors to a topic, sit down with a character, and talk. The doors and first questions are ready-made. Claude, on the player's own account, answers once they sit and talk.

Swipe sideways to change where you are: your own room, the front hall, Bea's kitchen or Wren's garden. Each has its own host and the same four doors. The doors swing open after the hello. Pick one and the others slam shut while you flip through it. Up and down is left free, for moving between games later.

It took the place of Quest island, at the same address. The old game is in this repository's history, at commit `d088751`.

## The talk

There is one place to type: Claude's own text box. Things you might say float up out of it as thoughts, and you tap one to say it. The character thinks for a moment, then answers a letter at a time (tap the speech bubble to finish at once). Its ending question is in bold, and Claude may pick out a word or two in bold italics. The thoughts wait three beats after the last word, then rise one at a time, slower after a long one, with "or say it your own way" last. If there are more than fit, they take turns, and scrolling over them brings back the earlier ones. They stay away while the player is typing. If no answer comes back, the talk quietly opens up again.

Every talk saves itself, one page a visit, in a notebook for that topic. The notebooks stand on the shelf in **My room**, one swipe from the front hall. Tap one to read it or tear out a page. The characters remember: next time they ask about what you said, or about the small thing you were going to try, and once in a while they bring up a talk from another room.

The only button at the top is the sound. With it on, the characters read their lines out loud using the device's own voice, or murmur where the device can't. The help screens with phone numbers appear at once and are never read out.

A line at the top points up to Claude's own bar and asks the player to allow permissions. Only the player can do that. The line goes away for good when Claude's first answer reaches the game.

## What Claude is told

The rules for how to talk are sent once, when the game opens. After that a quiet note carries only what matters now: a card for the character on screen, a card for the topic, and the talk so far. It changes when the player moves. The card also goes back with the first answer in each room, in case the note gets lost.

## Taps and permission

Claude asks the player before a game may send a message for them, and the game can't switch that off. So most taps send nothing. First questions are ready-made, and for the rest the player's own Claude writes the reply behind each suggestion ahead of time, during the talk. The game plays that reply at once and quietly tells Claude what was said. A tap only sends a message when there is no reply ready, when the words sound serious, or for "What do you think?". Typing in Claude's own box is the player's own message.

## Play

Open the web address and tap the two buttons: **Add to Claude**, then **Open it**. If Claude asks permission, allow it. If you had Quest island, skip the first button and say "Open The little room" in a new chat. If that fails, go to Customize, Connectors, Quest island in Claude and choose **Refresh tools list**.

## Good to know

- **What is kept.** Notebooks and settings stay in the player's browser or app. Claude is shown what they tap in a talk, that topic's notebook, sometimes one line from an earlier talk, the time of day, and whether they have been here before. Claude's answers, with a one-line note of what the player said and the character's line about it, wait on the server under a private code and are deleted about an hour after the last one. The talk itself is an ordinary Claude chat, so it stays in the player's Claude history.
- **Care.** It is for adults. The characters are not therapists and never claim to be. If someone may be in danger, the game shows phone numbers and leaves that line out of the notebook.
- **Before you open it to the public,** add your own privacy notice, with who runs the site and how to reach them.

## Change it

Edit the files in `src/`, run `node build.mjs`, and commit `worker.js` too. Cloudflare puts `main` online by itself. The Cloudflare project keeps the name `quest-island`, so the address stays the same.

| File | What it holds |
| --- | --- |
| `src/words.js` | Every room, character and ready-made line, and the cards that tell Claude how each character talks and what each topic is about. `HUBS` lists the places you swipe between |
| `src/game.js` | How the game plays |
| `src/link.js` | How the game talks to Claude |
| `src/server.js` | The server, Claude's instructions and the start page |
| `src/art.js`, `people.js`, `rooms.js`, `keeps.js`, `talk.js` | The drawings |
| `src/walk.js` | The flips and other ways to reach a door |
| `src/travel.js` | The camera going through a door, and back |
| `src/sound.js` | The sounds |
| `tests/` | Checks that play the game in a pretend Claude app |

## Test it

Build first, then run `npm test`. It plays the finished `worker.js` in a browser, on a pretend phone, and takes about a minute. To run one check, use its name: `node tests/game.mjs claude`. Pictures go in a `little-room-pictures` folder in your computer's temporary files.

The tests need Playwright, which isn't installed with the project: `npm install --no-save playwright`, then `npx playwright install chromium`. They can't show how the real Claude app behaves, so try big changes on a phone too.
