# The little room

A cosy talking game you play inside Claude. You tap through doors to a topic, sit down with a character, and talk. The doors and first questions are ready-made. Claude, on the player's own account, answers once they sit and talk.

Swipe sideways to change where you are: your own room, the front hall, Bea's kitchen or Wren's garden. Each has its own host and the same four doors. The doors swing open after the hello. Pick one and the others slam shut while you flip through it. Up and down is left free, for moving between games later.

It took the place of Quest island, at the same address. The old game is in this repository's history, at commit `d088751`.

## The talk

There is one place to type: Claude's own text box. Things you might say float up out of it as thoughts, and you tap one to say it. Everything else is on the table or in the room:

- **The mug:** a quiet minute.
- **The glowing note:** what the character wrote about what you said. Tap to uncover it.
- **The ribbon:** keep this talk. They write it down, close the book and put it on the shelf, and the talk goes on.
- **The shelf:** your saved talks.
- **Sticky notes and a candle** come out once you have said a few things: one small step for the wall, or something to burn or float away. What you let go of is never saved.
- **The little door, top left,** or a swipe to the right: the way back. If you leave without the ribbon, your page waits on the table.

Words arrive a letter at a time (tap the speech bubble to finish them at once). While you wait, the character listens, writes your words down and thinks, and you can see each step. With sound on they read their lines out loud using the device's own voice, or murmur softly where the device can't. The help screens with phone numbers appear at once and are never read out.

A line at the top points up to Claude's own bar, asking the player to allow permissions. Only the player can do that, so the game can't have a button for it. Tap the line to hide it for good.

## Play

Open the web address and tap the two buttons: **Add to Claude**, then **Open it**. If Claude asks permission, allow it. If you had Quest island, skip the first button and say "Open The little room" in a new chat. If that fails, go to Customize, Connectors, Quest island in Claude and choose **Refresh tools list**.

## Good to know

- **Fewer permission questions.** Typing in Claude's own message box needs no permission for the message. Thoughts tapped in the game send a message for the player, so Claude may ask each time.
- **What is kept.** Notebooks, keepsakes and settings stay in the player's browser or app. Claude is shown what they tap in a talk and that topic's notebook, or the whole week's notes if they ask for a longer letter. Claude's answers, with a one-line note of what the player said and the character's line about it, wait on the server under a private code and are deleted about an hour after the last one. The talk itself is an ordinary Claude chat, so it stays in the player's Claude history.
- **Care.** It is for adults. The characters are not therapists and never claim to be. If someone may be in danger, the game shows phone numbers and leaves that line out of the notebook.
- **Before you open it to the public,** add your own privacy notice, with who runs the site and how to reach them.

## Change it

Edit the files in `src/`, run `node build.mjs`, and commit `worker.js` too. Cloudflare puts `main` online by itself. The Cloudflare project keeps the name `quest-island`, so the address stays the same.

| File | What it holds |
| --- | --- |
| `src/words.js` | Every room, character and ready-made line. `HUBS` lists the places you swipe between |
| `src/game.js` | How the game plays |
| `src/link.js` | How the game talks to Claude |
| `src/server.js` | The server, Claude's instructions and the start page |
| `src/art.js`, `people.js`, `rooms.js`, `keeps.js`, `talk.js` | The drawings |
| `src/walk.js` | The flips and other ways to reach a door |
| `src/travel.js` | The camera going through a door, and back |
| `src/sound.js` | The sounds |
