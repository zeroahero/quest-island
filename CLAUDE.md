# The little room: notes for Claude

A cosy talking game played inside Claude, for people who want to talk about their life.
Read THE-LITTLE-ROOM.md first for how it plays. README.md is the front page for visitors. This file is how to work on it.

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
4. Commit `worker.js` together with `src/`. Update THE-LITTLE-ROOM.md if the game plays differently.
5. After pushing `main`, check that the Cloudflare build passed. It sometimes shows
   a failure and then passes on its own a few seconds later, so look twice.

Add a test for each new feature or fixed bug, in `tests/game.mjs`, `tests/books.mjs` for the books and the safe copy,
`tests/feed.mjs` for swiping, or a game's own `test.mjs`. `tests/every.mjs` runs by itself for every game.

## Decisions already made. Do not undo them without asking
- One place to type: Claude's own text box. No text box in the game.
- Sound is the only button at the top. No menu. It is on by default in every game and heard from the first tap. Turned off, the device
  remembers (`mute`, kept by `feed/feed.js`, not in the locked copy). The welcome has one button.
- Few buttons. Things on screen should explain themselves.
- No help pop-ups. The owner removed them all: the help cards, the "Need a person now?" line, "Talk to a
  real person" in My room, the crisis number on the welcome card. Don't bring them back without asking. Kept on
  purpose: the crisis number under "How it works and privacy" and on the start page.
- Room sounds: the owner took the old room noises out, then asked for room sounds back on 30 Dec 2026, one for each place
  (`src/ambient.js`). Front hall a warm hum, My room a slow piano, Bea's kitchen a simmering pan, Wren's garden crickets,
  Relationships a fire, Work far-off talk and typing, Health water, Money rain on the shop. Deeper rooms and talks keep their
  place's sound: softer in a talk, softer still under a voice. Off with the one sound button, in other games and when the phone is away.
  No recordings, nothing that loops where you could notice, all equally loud (`LEVEL`), and little below 200 Hz, which phones can't play.
- Serious talks are kept like any other (the owner's choice: "that's the point of the game"). In the notebook and the books, with a
  sketch, a hello, a name on the door, someone waiting. No special handling and no rules to Claude about danger, therapy,
  doctors, romance, sex or age: Claude decides for itself. Old marks in saves (`hush`, `hard`, `quiet`) are read and kept, but do
  nothing. An old chat may still send `support`: it is ignored.
- Claude stays the character all the way through, with one small mark (·) in the chat and no words. Asking for nothing doesn't
  work: after a tap on a phone, Claude feels it owes a reply and writes one anyway. "Write only: ·" in what `reply_in_room` gives
  back is what works (24 of 24 answers, in 8 test chats, against none), so keep it as the last thing said there. The rules say nothing about Claude being an AI, on
  purpose (the owner's choice): Claude already knows to be honest about it. No reminders, and never a rule to deny it. What
  players read (welcome, privacy, start page) does say it.
- The rules for Claude are short, on purpose. `HOW` and every description it reads stay under 600 words together (the "server"
  test counts them). Before adding a rule, try code, or an example in `HOW`. Nothing in them names flirting or goodnight: being
  this person all the way through, and the last example, cover both.
- While the game is open Claude always stays in character and always answers through `reply_in_room` (the owner's rule, in capitals in `HOW`).
  The Claude app hands a tap to Claude as a message from the app, "not the person's words", and Claude may not have the rules or the room code in
  that chat. So the message itself says who tapped, who it is for and that they wait (`L.send` in `src/link.js`), and the tools say a message from
  the game means it is already open. Say what is true there; never argue with the app's label. No orders in a note
  or a message: Claude is right to check with the player before it follows an app's orders, and then nobody answers in the game. Try changes with real chats, faster models too.
- Claude does all the talking. No reply from a character is ever written by us. The game is the
  player's own Claude, so a canned reply would give it away. What is ours in `src/words.js`: door
  names, the questions on the doors, room hellos, the player's own first lines, and the short
  pause lines in `src/think.js`. The "ours" test checks this.
- Suggestions float up as thoughts:
  - First ones in each topic: plain player lines (`a`). A tap goes to Claude. Never add a reply.
  - After Claude answers: written by Claude with its answer (`choices` in `src/server.js`), each
    with its reply, two steps deep. The game plays those at once, sends nothing, and tells Claude
    quietly what was said. When they run out, the tap goes to Claude.
  - If Claude left the reply out, the tap goes to Claude. Nothing else decides it: serious words with a reply play at once too.
- The character is a light layer on the player's own Claude: its tone, humour, language and what it
  knows about them come first. Cards say who someone is and what they notice, not how they speak.
  British charm is fine, but no words an American wouldn't know.
- Answers match the moment: short for light things, real depth when it is needed. A long answer
  comes in parts (`fold` and `page` in `src/game.js`), never over the face, never in tiny text,
  never to scroll. Each part gets a bubble its own size, off the hair when the words leave room (`high`, `few`). Suggestions wait for the last part.
- As the game opens, Claude may add a hello (`hello`) in the same call. First words for a room (`openings`) are no longer asked
  for. An old chat may still send them, and they work.
  Nothing private in the hall (`PLAIN` in `src/game.js`: three word lists, and only English, because the lists know no other language).
- When Claude can't be reached, the game says so in its own small print (`notice`), with no name on
  it, and offers "Try again". Never a stand-in line from a character. A message Claude is still
  holding is never sent twice.
- Suggestions wait one beat after the last word is written or read out (`BEAT` in
  `src/game.js`), then rise one at a time: one beat after a short one, up to three after a
  long one. "or say it your own way" comes last, in bold. They are gone while the player types.
- A tap always means the thought that was under the finger when it came down (`aimed` in `src/game.js`). The first ones go straight to their own
  place. With a finger down nothing moves, and they rest seven beats or more (`REST`) before taking turns. They set off slowly, so a finger already on its way still gets the right one.
  A thought that slips out from under the finger, or is put up afresh meanwhile, still gets the tap, whatever the browser says was tapped. The first ones must not move
  on the screen when the next comes up: measure where they are seen, not only where they belong. The "put", "lost" and "steady" tests check it.
- If there are more suggestions than fit, they take turns. Scrolling up and down over them
  shows the earlier ones. Up and down anywhere else moves between games.
- The ending question is always bold (`rich` in `src/words.js`). Claude also marks
  the words that carry the meaning with **two stars**, shown in bold italics, several across a longer answer. With the keyboard up, the question stays in view.
- While waiting, a light moment shows only "Bea is thinking" (or whoever it is). A deep one gets a
  pause that looks real (`src/think.js`): maybe a line, a pencil to the temple, notes, a look up.
  `depth` in `src/game.js` decides. Serious talks are still and gentle. Lines and starts don't repeat
  until the rest are used. A finished answer never waits more than about half a second for it.
  Poses are names (`data-pose` on `#scene`), drawn in `talk.js` and `style.css`.
- The game never sees Claude's answer being written, only the finished one, so typed words can't get
  a pause line in time. The host just jots something down, quietly, when the keyboard goes away.
- The "allow all permissions" line hides itself after Claude's first answer.
- Every talk saves itself. My room holds only the notebooks and "Empty everything".
- Keep the space above Claude's text box empty. Claude's chat bar can cover it.
- All four front doors are open. A door marked `soon` in `src/words.js` would stay shut and dim, and
  only rattle. To open one, take `soon` away and give its host a card.
- Shown names: robot is Pip, mara is Rosa, ines is Hana, theo is Maeve, odell is Victor. kofi, yasmin,
  charlie, marisol and freya are shown as they are spelled. The ids never change, because saved notebooks use them.
- Coming back: whoever you talked to last waits in the front hall with the notebook (`expect` in
  `src/game.js`), for 60 days. No extra button. Partner, Sex life,
  Health and Money topics are not named out loud there (`shy` in `src/game.js`).
- Claude writes a `hello` for the next visit during the talk. It is used once. Without one, or if
  it is old, the character asks the question on the door.
- Signs learn people: one short word or name, handwritten on the topic's door. The game works it out from whose book was
  written in (`sign` in `src/books.js`). An old chat may still send one. Only topics
  with `person` in `src/words.js`, and never Partner, Sex life, Health or Money. At Work, only My boss
  and Co-workers. The server and the game both check.
- Every character may know everything, whatever room it was said in. Only the front hall is careful, because others may see the
  screen: what Claude is told there leaves out lines from the Sex life, Health and Money rooms (marked `r` in the books, by
  `wing` in `src/game.js`) and earlier talks behind the four private doors (`shy`).
- In My room the notebook of the last talk leans out of the shelf a little (`last` in `src/rooms.js`). Nothing else on the shelf changes for it.
- My room has space for sixteen notebooks. After that, topics from one room share a notebook (`books`).
  No page is ever lost.
- Small rewards have no words, points or streaks: the rain eases with the mood (`light`), and
  "I tried it" gets a clink, a warmer lamp and the cat looking up.
- `learn` picks up what they call their partner only from the player's own plain words,
  not from "my ex-husband" or "my brother's wife".
- The welcome is one short card that fits a small phone without scrolling: age, that everyone is Claude, an AI, not a therapist,
  and one line about privacy. Everything else is one tap away, in `<template id="small">` in `src/index.html`.
- On the very first visit "Tap a door, or swipe to look around" shows for a few seconds after the welcome, where the game's name comes next. Once only (`hint` in `src/game.js`).
- In a talk the wall runs up behind the header, and the topic's name hangs on it like a sign.
- On a very small phone (`tiny` in `src/style.css`) the header is one line, so the room gets the space.
  Signs grow until they can be read.
- The last door, into a talk, is walked through together: both get up, the character first, the player
  behind, then they sit down. Back out the same way. All other doors keep the flips (`walk.js`, `travel.js`).
  The player's face is never shown. A tap, a key, an answer from Claude, a new screen size or putting the
  phone away ends the walk at once (`Stroll.skip()`), so nothing ever waits for it. With less movement
  asked for, or the keyboard up, it is a simple fade. Whoever waited in the hall walks you straight in.
  The books on the desk are painted ahead of time in a room (`Table.warm`), or a few thousandths of a second at a time on the way (`Desk`), never all at once.
  Every book lies there from the first moment with what it has so far: a plain cover in its own color, then its pattern and name, then the face (`plain` in
  `src/book.js`). On a slow phone the rest is painted after they sit down, just as slowly. Never leave a book out, and never finish them in one go.
- Room to room (`travel.js`): never more than two rooms on screen, each one flat picture that is only moved, grown and faded. The old wall
  has a real hole where the doorway is. Work is spread over frames (`turn`), and what can wait waits until the camera lands (`later`).
  Going back, the old room only steps back a little until the next one is ready, so it is never small and alone in the sky.
  A tap, a key or an answer from Claude ends it at once. The "dive", "dives" and "hurry" tests check it, white pictures included.
- Faces (`src/faces.js`): everyone in the books has a face right away, and only the player is drawn from behind (`Figure`'s `back`), never with
  a face. What was said is inked and painted. What was not said stays soft pencil with slanted shading, on bare paper: no skin color, hair color,
  clothes color, age or gender is ever guessed, and nothing comes from a name. What makes a face its own (`me` in `Face`) comes from the book's id,
  so it is the same every time and on every device, and stays as facts fill in. Never let it depend on the looks. The owner chose this on 30 Dec 2026.
  `looks` in `src/books.js` gathers what was said from the look and all the facts, not from facts about somebody else. The "faces" test checks it.
  Shading strokes are marked `few` so they are quick, and a portrait is painted in short pieces (`makeFace`): keep both.
- Books: one for each person, stacked on every host's desk, the player's own at the bottom. A new one slips in quietly. The
  host reaches for whoever is being talked about: at once after a tap, when the answer arrives after typing.
- Claude writes every line in the books (`people` in `src/server.js`): who, what happened, what lasts, what to draw, what was
  wrong. The game does the rest: it finds the right book (`same` in `src/books.js`) and takes the face from the facts. With two
  brothers it never guesses. Loose ends, a line for opening the book, and the picture of the two together are no longer asked
  for, but books that have them still load, show and sync. A correction crosses the old line out. A torn line or a
  book taken away never comes back by itself: `cut` and `gone` in `src/books.js` remember, and Claude is told. The character
  checks once before a book goes.
- The thoughts never lie on what can be tapped on the desk: a strip of table under the books stays free (`GAP` in `src/game.js`). On a very small phone they take turns in one row. All the covers together lie
  from the chin down, never over the face.
- The open book never covers the host's mouth. An answer that arrives while a book is open waits, with a small note.
- Memory start: the first time only, light things only, never after "Empty everything". `meet` in `src/game.js` checks again.
- Never in the books: scores, streaks, reminders, badges. The voice of a line leans to the player's own Claude.
- Saving is on the device first, then a locked copy on our server (`src/safe.js`, `src/homes.js`). No sign-in.
  `plus` in a home is kept free for a supporter's mark later.
- Swiping sideways moves between places. Up and down moves between games, talks included.
- On phones a slice of the rooms next door peeks in at both edges, faded (`peek` in `src/game.js`): two small flat pictures without names, painted once a moment
  after everything is still, and away during a walk or a swipe. A tap on one goes there. A wide screen shows the real neighbours, as before.
- The feed (`feed/`): still screens move with a flick anywhere. During play only a swipe up from the strip above
  Claude's box is ours, and it calls the names. While they are out a flick anywhere changes games. A drag in play always aims.
  Earlier suggestions and lists scroll first. In the room a long pull from the strip is a normal swipe.
- In a game being played, a finger that has rested a quarter of a second is holding something, so a drifting thumb doesn't break the hold. From then on
  only a quick flick straight from the rest (24 px within 90 thousandths of a second, `HELD`, `FLICK` and `WINDOW` in `feed/swipe.js`) changes games, at once.
  A finger that has slid or drifted is the game's until it is lifted, however fast it then goes up; lifting and flicking up leaves (the owner's rule, 31 Dec 2026).
  Older games say in `still` which of their play is dragged upward. Only there an upward flick stays the game's. The "lift" tests check it. Every other swipe is as it was. The "bring-hold" test checks it.
- No bar. Every game fills the screen edge to edge, behind Claude's box too. Over it lie "the names": the game's name and `about` line
  bottom left, and Home, Like and Favorites in a column on the right, white on a soft dark fade. They go when play starts and stay away
  in a talk. Nothing changes size when they come or go. They never cover doors, signs, faces or buttons (the "full" test checks).
  Only real things there: no counts, prices, makers or tabs. More buttons go on top of the column.
- On a computer every game fills the window from side to side (the owner's choice, 31 Dec 2026), never a phone-shaped strip in the middle. The `-desk` tests check it.
- The big play button belongs to a game's first scene only. A game they have begun waits just as they left it, with "Keep playing".
- Behind everything is the sky color (`--sky`), so nothing can flash white. The names hide while a room changes (`going`).
- Each game is one folder in `games/`, found by its `game.json`. See `games/README.md`. Never keep a list of games by hand: after a game comes in or changes, `node games/readmes.mjs` writes `games/INDEX.md` and each game's README. Where a game comes up is only in `feed/order.json`, never in the game or its README (the owner's choice, 2 Jan 2027).
- A finished one-file game comes in with `node games/bring.mjs N`, and again for each newer copy (`games/README.md`). Only `own.json`, `own.js` and `own.css` in its folder are
  written by hand. Fix a fault in the game itself on its own branch, never in the files that `bring.mjs` writes.
- Only the picture of the first game after the room travels with the opening page. The others come when they are one swipe away or the favorites open (`picture` in `feed/feed.js`).
- The room's animations are paused one by one while the slides move (`hush` in `feed/feed.js`). No style rule for everything in the room there: it makes the phone look at all of it again.
- Only the game on screen runs. One sound switch for all. Other games load only when somebody goes to them.
- In another game Claude answers as itself (`from` is the game's id), in that game's bubble. An answer meant for the room waits there.
- A swipe to another game ends a walk and closes an open book first (`leave` in `src/game.js`), so nothing runs on behind it.
- Snipe may be public. Nothing else from the place it came from may.
- Removed on purpose: keepsakes, weekly letter, roof, character stories, candle, notepad,
  sticky notes, ribbon, envelope, quiet minute, paper slip, changing the host.

## Must always be true
- A first line marked `help` in `src/words.js` goes to Claude, with the still pause.
- Tearing out a page takes its hello and its name on the door with it.
- What players read says the game is for adults, and that the characters are not therapists. The "I'm 18 or over" buttons stay.
- The privacy wording says serious things are kept too, on the device and in the locked copy, until torn out.
- Players' notebooks survive every update. They live on the player's device under
  `little-room-1`. If the saved format changes, `load()` in `src/game.js` must still read
  the old one. The "old" test checks this.
- The main key is never shown to Claude, put in the chat or sent to the server. Only `game_sync`, which Claude can't use, carries
  the safe copy.
- Putting two devices together must give the same result in any order and when repeated, and never lose a line. The "join" test
  checks this. Lines have ids: don't match them by their words.
- An answer leaves the server about half a minute after the game says it has it; what nobody picked up goes after an hour.
- A chat goes with the books by itself only when it was opened new on this device or was here before. Any other chat asks first, with the
  card the game already has (`claim`), and until a yes its answers can only add lines (`gentle` in `src/books.js`). The "handed" test checks this.
- If what is on the device isn't what was last sent, the locked copy is fetched and joined before anything is sent. The "damaged" test checks this.
- Answers that are already waiting are played after the books are in, for eight seconds at most (`arriving` in `src/safe.js`). The "early" test checks this.
- "Mom" and "Mom, your mom" become one book only when nobody else fits (`pair` in `src/books.js`).
- Dates in the books always move forward, even when a device's clock is wrong (`Books.newest`, `Books.slide`). A change is never
  older than what it changes.
- The server limits how much all copies together may grow in a day (`grow` in `src/homes.js`), never by network: every player comes through Claude's.
- A book taken away takes its name on a door and any hello about them along.
- The hourly clean-up of answers (`sweep` in `src/homes.js`) must never delete a home.
- Never get around Claude's permission questions in a hidden way.
- If what is stored or shown to Claude changes, update the privacy wording in the welcome
  (`src/index.html`), the start page (`src/server.js`) and THE-LITTLE-ROOM.md.

## Projects being got ready for the game
- Each one is on its own branch, `game-N`, in `projects/game-N/`, with a `HANDOFF.md`. It never goes to `main` from there:
  a finished one is moved into `games/` and joins the feed.
- This repository can be read by anyone: no passwords, keys or private details, on any branch.
- Gemini reviews them: the owner types `/gemini-review game-N` in Antigravity, opened on this repository. Claude's side is
  `.agents/skills/gemini-review/for-claude.md`; its test is `python3 -B .agents/test_gemini_handoff.py`.

## Good to know
- The walk knows no room by name. `Room` in `src/rooms.js` puts the furniture in groups (`data-p`: corner,
  seat, mid, side, sofa, rest) and the walk uses those, so a new room works by itself if it keeps them.
- The people are drawn in `src/people.js` (Painted look). `src/walkers.js` draws the same people standing,
  from every side. A new person needs an entry in `CAST` and one in `WEAR` in `src/walkers.js`.
- Plain JavaScript, with nothing to install for the game itself.
- The rooms, shelf things and talk pictures for Work, Health and Money are in `rooms-more.js`,
  `keeps-more.js` and `talk-more.js`. Give a new room its own light, furniture, wall and window, not new colours only.
- Words are in `src/words.js`. Claude's rules are `HOW` in `src/server.js`, sent once when the
  game opens. Keep the rules short. The whole answer belongs in the game, because words in the chat cover the picture.
- New host pictures need `.notebook` and `.front` (with `.arms` inside) in `src/talk.js`. The arms that
  reach and write are the same painted ones: `Portrait.limbs` gives the pieces and `src/desk.js` moves them.
- Claude only gets the card for the character (`PEOPLE`) and topic (`TOPICS`) on screen, both
  in `src/words.js`. `about()` in `src/game.js` puts them in the quiet note. Don't send all of
  them at once. The note repeats nothing Claude has seen: only the first line at the table, and taps answered ahead (`unheard`). Charlie is written without he or she.
- Answers notice things, have opinions, and ask what they really want to know. A talk lasts as long as the player likes. That is
  all the rules say about it.
- If the tools in `src/server.js` change, players may need to choose "Refresh tools list"
  in Claude and start a new chat.
- No `</script` inside any script file. The build stops if it finds one.
- No pattern that looks behind (`(?<=` or `(?<!`) either: iPhones before iOS 16.4 can't read it and the game wouldn't start. The build stops there too.
- Keep the Cloudflare project name `quest-island` and the class name `Island`. Changing
  them would break the address or the live site.
- The tests use a pretend Claude app. They cannot show the real permission pop-up, the real
  keyboard or Claude's own chat bar.
