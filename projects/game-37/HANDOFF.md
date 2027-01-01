READY

# No, Not Like That (game-37)

Teach a tin butler. He learns exactly that.

**How it plays:** press one of three things to hand it to him, slide sideways to show him where it goes, or tap him to nod. Ring the bell and he does a row alone.

**In it:** 7 rooms, 34 lessons, 7 evenings, 14 side lessons of three kinds, 14 parts, a family of 10, a rival in 5 lessons, 34 mistakes and 100 mishaps to collect, 20 dares, 13 coats of paint, a catalogue with 26 things, a last question with no right answer, an endless "Your turn", and six odd sorts of made-up houses after it.

## New in January 2027

- **Side lessons** (`SD`), two a room, right after the lesson named in `after`, and on the house card with a yellow edge until done. What is wanted is drawn afresh each time (`wanted`). Each gives a present for the wall, once (`GIFT`).
  - `you`: he shows four or six, then you do ten against a clock (`watch`, `mine`, `stepMine`, `limit`). What he shows always leaves one answer only (`couldBe`, `shows`), and stays in the two boxes over his head.
  - `hid`: the signs show "?". A wrong guess is put right, costs one example more, and he learns what is right.
  - `med`: five wrong examples are in his head already (`meddle`). Every example of yours takes one away (`unteach`).
- **Your turn without end** (`TURN`): a new rule and room after every six right, three mistakes, `M.best`.
- **Evenings**: three times you may slide him the right way (`point`), and he remembers it.
- **Biscuits** (`M.jar`), only after a row that passes and only when you showed him something: one for each thing he had never seen, three for a shiny one, one for each example left over, ten for a present. Also one for every new mishap, five for a dare. An evening watched again pays only for doing better. They buy hats, friends, tablecloths, bells and rugs (`SHOP`).
- **Mishaps** (`M.mis`): every thing in every wrong place.
- **Places answer back** (`SND.gag`, `GAGW`), and what was put away lies in a pile in front.
- **Other houses** (`oddOf`): leaning, dark with a lighthouse lamp, silent, wrapped, upside down, badly taught.
- A third ink, gold (`GOLD`), is only for treasure.
- An old save gets a biscuit for every spoon, and its book of mistakes counts as mishaps.

## Run it and test it

- Open `projects/game-37/game/index.html` in a browser. Nothing to install, nothing from the internet.
- Quick check: `node projects/game-37/test/check.mjs`. It also plays a whole game with the rules alone.
- `pictures/` has eight staged moments: saying no, a new thing in his hands, against Sterling, two alike, two people who disagree, an evening (phone), the ending and the house (computer).

## How he learns

Ridge regression over the marks he can notice, plus one for "anything at all", with his old habits as the starting point (`learn`, `solve`, `LAM`). The picture over his head shows the real numbers: nothing about it is staged. He acts alone when the sum passes `SURE`.

## What has been tested, and how

- Bots with the rules alone, 60 games of each kind. Well-chosen examples beat many: in lessons with one rule, about 4 chosen examples get 97 of 100 right, 7 random ones about 93. With two people who disagree, chosen ones win by more. All kinds reach the ending, and both answers at the end happen.
- A bot with real touches played every lesson and the ending, in pieces rather than in one sitting, at 390x844 and 360x640 with faked insets (50 and 140), and every lesson at 1280x800, 1366x640, 1366x768 or 1920x1080. With reloads in some of it. No page errors, no card outside its space.
- Real swipes in a copy of the feed, in 26 moments (first part, first lesson, a held thing, the bell, timing, a row alone, an evening, every card, the ending, the other house). It left at once every time. One change was found and mended: the very first press stuck after a swipe.
- About 60,000 damaged saves, and 43,000 more after the last changes: none broke the rules.
- Mouse and keys at 1366x768, 1920x1080 and 1100x650, with the window changing size in between, and back to a phone.
- The app's own tests for a phone, a small phone and a computer window (`tests/every.mjs`), in a copy of the app.
- Drawing took about 12 ms a frame at double sharpness without graphics help.
- No person has played it yet. Never on a real phone, never listened to.

## The review of 31 December 2026

Gemini, through AI Studio, looked at commit f48f842: one look at pictures and film, one read of the code. 17 findings: 13 real, 4 partly right.

Pictures:
1. "No, not like that!" covered his eyes and the signs: it now lands at his feet.
2. Pictures in his head overlapped: two clear rows, always apart. On short screens one row.
3. The last picture cut off the magnet and hats: made taller.
4. Remarks were drawn over his face: now on a strip of paper at his feet.
5. A person hung over the edge of a sign: smaller, inside it.
6. The drawn hand was hidden behind the words at the ending: it now points from above them.
7. Two cards in the book could read the same: each now carries the mark of its lesson.
8. and 9. The small butler and his shadow touched the table's edge: moved off it.

Code:
1. The dare for getting everything wrong could never be won: it can.
2. The first evening held the pink love letter, which nobody can have taught him: it no longer does.
3. A press taken away does not make the game wait for a touch: left as it is. Leaving the page or the feed does make it wait, and that was tested.
4. Changing the spare part in a lesson did nothing until the next: it works at once.
5. After "wait" the pictures over his head stayed dim: they come back.
6. A coat already owned could be announced in the other houses: no longer.
7. The card could blame something blotted out: no longer.
8. A dare quietly left out the simple lessons: it now asks for two examples or fewer, in any lesson.

`test/check.mjs` now fails on code faults 1 and 2.

## Computer windows

A window at least 1000 wide and wider than it is high counts as a computer (`wide` in `size`). It is laid out as if it were about 760 high and grown from there (`Z`), so everything gets bigger with the window. Places, plates and thoughts spread out, the room goes on to both sides, and the cards are wider. Where a pointer is must be divided by `Z`, and where a thing is on the screen multiplied by it.

## What is still weak

- The time to the ending is a guess: 24 to 28 minutes of pure play for bots that never stop to think, so perhaps 45 to 60 for a person.
- The hardest lessons (`r5` most of all) are failed at first by about half of the middling bots. A fail gives three more examples and keeps what he knows.
- A reload in the middle of a lesson starts that lesson again.

## What must not change

- The save key `no-not-like-that-1`, `v: 1`, the ids of lessons, side lessons, parts and catalogue things, and the order of `TR`: saves point at them. New lessons never go into the middle of `LE` (an old save would lose what comes after): that is why side lessons have a list of their own.
- No biscuits for doing nothing: the `jar` and `kinds` tests check it.
- The love letter at the end of the first lesson is meant to go wrong: with one eye he can't know. It costs nothing, and the next lesson mends it.
- What is told at the end is counted from what the player really showed him (`rec`, `verdict`). Never make it up.
- Nothing uses up or down. No streaks, no goals that count time, no real money.

## Notes for moving it into the app

- Script, in order: rules (`/* SIM */` to `/* END SIM */`), inks and family, things, places, him, sound, scene, cards, ending, loop.
- Names for the feed: `save()`, `pause()`, `resume()`, `muted`, `card` (a card is open), `M` (what is saved), `s` (the lesson), `V` (the picture), `spoons(M)`. Sound button `#snd`.
- `still:()=>true` is safe: see the swipe test above. `rest:()=>card?100:0` is fine.
- To stop: `pause()` cancels the frame loop and suspends the sound. There are no timers. After it, a lesson waits for a touch.
- It reads `innerWidth` and `innerHeight`, and the safe areas from `#probe`, on every resize, and looks again when either has changed since.
