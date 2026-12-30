# The little room

A cosy talking game you play inside Claude. You tap through doors to a topic, sit down with a character, and talk. The doors and the questions on them are ready-made. Everything a character answers comes from Claude, on the player's own account, with whatever it already knows about them. The character is a light layer on top.

Swipe sideways to change where you are: your own room, the front hall, Bea's kitchen or Wren's garden. Each has its own host and the same four doors. The doors that are ready swing open after the hello. The ones marked Soon stay shut and dim. Pick one and the others slam shut while you flip through it. Up and down moves to other games.

It took the place of Quest island, at the same address. The old game is in this repository's history, at commit `d088751`.

## The talk

There is one place to type: Claude's own text box. Things you might say float up out of it as thoughts, and you tap one to say it. The character thinks, then answers a letter at a time (tap the speech bubble to finish at once). Its ending question is in bold, and Claude picks out the words that carry the meaning in bold italics. The thoughts wait one beat after the last word, then rise one at a time, slower after a long one, with "or say it your own way" last. If there are more than fit, they take turns, and scrolling over them brings back the earlier ones. They stay away while the player is typing.

Answers are as long as the moment needs. A long one comes in parts, each filling the bubble, cut between thoughts. While there is more, the bubble looks like a small stack and dots by the name show the place. It moves on by itself at reading pace. A tap moves on sooner, and a tap on the left side, or a swipe, goes back. What the player might say next waits for the last part.

When a talk goes deep, the character takes a moment: "Can I think for a moment?", or nothing at all, a pencil to the temple, a look out of the window, then notes. It is mixed fresh each time, and the device remembers what was used, so it doesn't repeat. Light moments just say "Bea is thinking". Serious ones are still and gentle.

The first things to say in each topic are ready-made lines for the player, and a tap sends them to Claude. After that Claude writes them, with its answers, two steps ahead, so most taps are answered at once. When those run out, the next tap goes to Claude.

If Claude can't be reached, says no or takes too long, the game says so in its own small print, never as the character, and offers "Try again". A late answer still lands.

Every talk saves itself, one page a visit, in a notebook for that topic. The notebooks stand on the shelf in **My room**, one swipe from the front hall. Tap one to read it or tear out a page. Claude is sometimes told one line from a talk in another room, and may bring it up.

When you come back to the game, whoever you talked to last is waiting in the front hall with your notebook. Tap them, or "Sit and talk", to carry on, or pick any door. They wait for about two months, and never after a serious talk. For Partner and Sex life they don't name the topic out loud. Back in a topic, the first words are ones Claude wrote for this visit during the last talk, used once. If there are none, it is the question on the door, and Claude has your notebook for that topic. As the game opens, Claude can also write a first hello for the hall and first words for a room or two, from what it knows about you. The hall is on show to anyone nearby, so a hello that sounds private is not used there.

Three small things answer the talk without words. Where it rains, the rain on the window eases as the talk gets lighter. "I tried it" makes the mugs clink when Claude answers, the lamp glow and the cat look up. And a topic's door can learn who it is about: its sign turns over and says "Mom" or "Sam" by hand. That never happens on Partner or Sex life doors, and tearing out the page takes the name down.

Nobody asks what you call your partner. The game says "partner" until you use a word yourself, like "my wife", and then uses yours.

The only button at the top is the sound. With it on, the characters read their lines out loud using the device's own voice, or murmur where the device can't. The help screens with phone numbers appear at once and are never read out.

A line at the top points up to Claude's own bar and asks the player to allow permissions. Only the player can do that. The line goes away for good when Claude's first answer reaches the game.

## Other games

Swipe up or down and the next game fills the screen, like in a video feed. For now there are two: the little room and Snipe the Animals. A talk waits exactly as it was left.

A small bar at the bottom has home, a heart for the game on screen, and favorites. It goes away when play starts. To bring it back, swipe up from just above Claude's box, or tap the small line there. While the bar is out, a flick anywhere changes games. In Snipe, drags anywhere else aim. On a computer, use the wheel, Page Up and Page Down, or the arrows at the side.

Only the game on screen runs. Another game loads the first time somebody goes to it, and asks for nothing. What the player types to Claude in Snipe is answered there, by their own Claude and not by a character. If phone numbers are showing, they stay on screen until they are closed, whichever game is open.

To add a game, see `games/README.md`.

## What Claude is told

The rules for how to talk are sent once, when the game opens. They ask Claude to sound like itself with this player. After that a quiet note carries only what matters now: a card for the character on screen, a card for the topic, and the talk so far. It changes when the player moves. The card also goes back with the first answer in each room, in case the note gets lost.

## Taps and permission

Claude asks the player before a game may send a message for them, and the game can't switch that off. A player may see that question when they tap:

- one of the first things to say in a topic
- a suggestion with no answer ready: usually every third tap, once two prepared answers have been used
- anything that sounds serious, "What do you think?" or "Try again"

Suggestions that Claude has already answered send nothing. The game plays the answer at once and quietly tells Claude what was said. Typing in Claude's own box is the player's own message, so that is never asked about. Claude may also ask before it uses the game's own tools, until the player picks "Always allow".

If the question is left open, the game says after a few seconds that Claude may be asking, and it never sends the same thing twice. If it is refused, the words go back to being a suggestion and nothing is written down.

## Play

Open the web address and tap the two buttons: **Add to Claude**, then **Open it**. If Claude asks permission, allow it. If you had Quest island, skip the first button and say "Open The little room" in a new chat. If that fails, go to Customize, Connectors, Quest island in Claude and choose **Refresh tools list**.

## Good to know

- **What is kept.** Notebooks and settings stay in the player's browser or app. Claude is shown what they tap and what is said in a talk, that topic's notebook, sometimes one line from an earlier talk, the time of day, whether they have been here before, and what they talked about last. In another game it is shown which game is open and how it is going. Favorites and what they win there stay on the device. Claude's answers, with a one-line note of what the player said, the character's line about it, things the player might say next, a hello for the next visit and sometimes a name for a door, wait on the server under a private code and are deleted about an hour after the last one. The talk itself is an ordinary Claude chat, so it stays in the player's Claude history. A door that has learned a name shows it to anyone looking at the screen.
- **The welcome.** The first card is short: what this is, the crisis number, one line about privacy and the two "I'm 18 or over" buttons. The full details are one tap away, under "How it works and privacy".
- **Care.** It is for adults. The characters are not therapists and never claim to be. If someone may be in danger, the game shows phone numbers and leaves that line out of the notebook. Nothing from a talk like that becomes a hello or a name on a door, and nobody waits in the hall because of it.
- **Before you open it to the public,** add your own privacy notice, with who runs the site and how to reach them.

## Change it

Edit the files in `src/`, run `node build.mjs`, and commit `worker.js` too. Cloudflare puts `main` online by itself. The Cloudflare project keeps the name `quest-island`, so the address stays the same.

| File | What it holds |
| --- | --- |
| `src/words.js` | Every room, the question on its door, first things a player might say, and the cards that tell Claude who each character is and what each topic is about. No answers. `HUBS` lists the places you swipe between |
| `src/game.js` | How the game plays |
| `src/think.js` | How a character thinks before a deep answer: the poses, the pause lines and how they are mixed |
| `src/link.js` | How the game talks to Claude |
| `src/server.js` | The server, Claude's instructions and the start page |
| `src/art.js`, `people.js`, `rooms.js`, `keeps.js`, `talk.js` | The drawings |
| `src/walk.js` | The flips and other ways to reach a door |
| `src/travel.js` | The camera going through a door, and back |
| `src/sound.js` | The sounds |
| `feed/` | Swiping between games, the bar, favorites and pausing |
| `games/` | One folder for each game. The little room's own files stay in `src/` |
| `shared/` | What every game plugs into |
| `tests/` | Checks that play the game in a pretend Claude app |

## Test it

Build first, then run `npm test`. It plays the finished `worker.js` in a browser, on a pretend phone, and takes about fifteen minutes. To run one check, use its name: `node tests/game.mjs claude`, or `node tests/feed.mjs title` for swiping. `N=50` before it swipes fifty times. Pictures go in a `little-room-pictures` folder in your computer's temporary files.

The tests need Playwright, which isn't installed with the project: `npm install --no-save playwright`, then `npx playwright install chromium`. They can't show how the real Claude app behaves, so try big changes on a phone too.
