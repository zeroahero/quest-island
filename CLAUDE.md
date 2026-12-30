# The little room: notes for Claude

A cosy talking game played inside Claude, for people who want to talk about their life.
Read README.md first for how it plays. This file is how to work on it.

## Working with the owner
- Write short, plain, friendly replies. Avoid technical words.
- Ask about design choices with multiple choice questions, before building.
- Pushing to `main` puts the game live straight away. Ask first, every time.
- Show pictures of anything that changes how the game looks.
- Say plainly what was not tested on a real phone.

## Build, test, publish
1. Edit files in `src/`. Never edit `worker.js` by hand.
2. Run `node build.mjs`, then `npm test`. All tests must pass.
3. Look at pictures of the changed screens: a phone (390x844), a small phone (360x640),
   an open foldable in dark mode (738x870), and with the keyboard up.
4. Commit `worker.js` together with `src/`. Update README.md if the game plays differently.
5. After pushing `main`, check that the Cloudflare build passed. It sometimes shows
   a failure and then passes on its own a few seconds later, so look twice.

Add a test for each new feature or fixed bug, in `tests/game.mjs`.

## Decisions already made. Do not undo them without asking
- One place to type: Claude's own text box. No text box in the game.
- Sound is the only button at the top. No menu.
- Few buttons. Things on screen should explain themselves.
- Suggestions float up as thoughts. Most taps send no message, because each message makes
  Claude ask the player for permission. The reply to a tap is already in the game:
  - First suggestions in each topic: written by us in `src/words.js`, the same for everyone.
  - Suggestions after Claude answers: written by the player's own Claude during the talk.
    Each one arrives with its reply attached (`choices` in `src/server.js`), and the game
    shows that reply when it is tapped.
  - After a ready-made reply, the suggestions must answer the question just asked. For our own
    replies they are the topic's `f` list in `src/words.js`: one list for each answer in `a`,
    each item `[tap, reply, face, notebook line]`, and an empty list for a help answer.
  - After a follow-up, after a reply Claude wrote ahead, or where `f` is missing, they are "What do
    you think?", "I'm not sure" and "Something else", which brings back the topic's unused answers.
  - If a suggestion has no reply, or the words sound serious, the tap goes to Claude.
- Suggestions wait one beat after the last word is written or read out (`BEAT` in
  `src/game.js`), then rise one at a time: one beat after a short one, up to three after a
  long one. "or say it your own way" comes last, in bold. They are gone while the player types.
- If there are more suggestions than fit, they take turns. Scrolling up and down over them
  shows the earlier ones. Up and down anywhere else stays free for other games later.
- The ending question is always bold (`rich` in `src/words.js`). Claude may also pick
  out a word or two with **two stars**, shown in bold italics. With the keyboard up, the question stays in view.
- While waiting, show only "Bea is thinking" (or whoever it is). If nothing comes, the talk
  quietly opens up again.
- The "allow all permissions" line hides itself after Claude's first answer.
- Every talk saves itself. My room holds only the notebooks, help and "Empty everything".
- Keep the space above Claude's text box empty. Claude's chat bar can cover it.
- Doors marked `soon` in `src/words.js` stay shut and dim, and only rattle. Work, Health and Money
  open together, on the same day. To open one, take `soon` away and give its host a card.
- Shown names: robot is Pip, mara is Rosa, ines is Hana, theo is Quentin, odell is Victor. The ids
  never change, because saved notebooks use them.
- Coming back: whoever you talked to last waits in the front hall with the notebook (`expect` in
  `src/game.js`), for 60 days. Not after a serious talk. No extra button. Partner and Sex life topics
  are not named out loud there.
- Claude writes a `hello` for the next visit during the talk. It is used once. Without one, or if
  it is old, the lines in `AGAIN` take turns.
- Signs learn people: `sign` is one short word or name, handwritten on the topic's door. Only topics
  with `person` in `src/words.js`, and never Partner or Sex life. The server and the game both check.
- Small rewards have no words, points or streaks: the rain eases with the mood (`light`), and
  "I tried it" gets a clink, a warmer lamp and the cat looking up.
- Never ask what they call their partner. `learn` picks it up only from the player's own plain words,
  not from "my ex-husband" or "my brother's wife".
- The welcome is one short card that fits a small phone without scrolling: age, crisis number, one line
  about privacy. Everything else is one tap away, in `<template id="small">` in `src/index.html`.
- In a talk the wall runs up behind the header, and the topic's name hangs on it like a sign.
- On a very small phone (`tiny` in `src/style.css`) the header is one line, so the room gets the space.
  Signs grow until they can be read.
- Swiping sideways moves between places. Up and down is kept free for other games later.
- Removed on purpose: keepsakes, weekly letter, roof, character stories, candle, notepad,
  sticky notes, ribbon, envelope, quiet minute, paper slip, changing the host.

## Must always be true
- Help numbers show at once, are easy to reach, and are never read out loud. This includes
  when the keyboard is up.
- If someone may be in danger, what they said is not kept in the notebook. No hello, name on a door or
  person waiting comes from that talk, and the rain never brightens while numbers show.
- Tearing out a page takes its hello and its name on the door with it.
- Serious words always go to Claude, never to a reply written ahead.
- The characters are not therapists. The game is for adults. No flirting or explicit content.
- Players' notebooks survive every update. They live on the player's device under
  `little-room-1`. If the saved format changes, `load()` in `src/game.js` must still read
  the old one. The "old" test checks this.
- Never get around Claude's permission questions in a hidden way.
- If what is stored or shown to Claude changes, update the privacy wording in the welcome
  (`src/index.html`), the start page (`src/server.js`) and README.md.

## Good to know
- Plain JavaScript, with nothing to install for the game itself.
- Words are in `src/words.js`. Claude's rules are `HOW` in `src/server.js`, sent once when the
  game opens. Keep them short, or Claude writes in the chat and covers the picture.
- Claude only gets the card for the character (`PEOPLE`) and topic (`TOPICS`) on screen, both
  in `src/words.js`. `about()` in `src/game.js` puts them in the quiet note. Don't send all of
  them at once. Quentin, Victor, Yasmin, Freya, Kofi and Charlie need cards before their rooms open.
  Charlie is written without he or she.
- Answers should notice something first, and most, not all, end with a question. When a talk
  winds down the character says they're here for the player: never tells them to go, never
  pushes for more.
- If the tools in `src/server.js` change, players may need to choose "Refresh tools list"
  in Claude and start a new chat.
- No `</script` inside any script file. The build stops if it finds one.
- Keep the Cloudflare project name `quest-island` and the class name `Island`. Changing
  them would break the address or the live site.
- The tests use a pretend Claude app. They cannot show the real permission pop-up, the real
  keyboard or Claude's own chat bar.
