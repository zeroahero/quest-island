This is a second look. Below is what you reported last time and what was done about it. Check each one: is it really mended, and did the mending break anything else? Then look for anything new of medium weight or more. Don't report again what is marked as left on purpose, unless the reason is wrong. If all is well, say so plainly.

1. high: A non-coat item can keep a caught scarf, crashing rendering and bricking the saved pile
   Done: A non-coat can no longer keep a scarf (deal() drops the tie when either end is not a coat), scarf() refuses it, and a pile saved by the old version is mended in goodPile() and kept.

2. high: Damaged localStorage saves can crash startup instead of falling back cleanly
   Done: load() and goodPile() check every field that is used later: best/lin/pk as plain objects with sane entries, cur.p, party, seed, the ids in up, tie, cat and hist. Sixteen kinds of damaged save were tried in the page.

3. medium: A vertical swipe or pointercancel during the opening demo ends the demo, starts audio, and saves to localStorage
   Done: While the game plays itself a finger only makes it wait. It ends on pointerup without a swipe; a swipe or pointercancel changes nothing, saves nothing, and stays silent.

4. medium: Keyboard Enter/Space triggers a previously focused toolbar button instead of the coat highlighted by Arrow keys
   Done: Arrow keys take the focus off a button, so Enter and Space go to the coat.

5. medium: Taking a single item while a coat is lifted lets the cat hop onto the lifted coat, causing the next match to fail silently
   Done: Taking a single thing puts a lifted coat down first.

6. low: Keyboard Undo and coat taps still fire during Pile 79's fade-out to the ending
   Done: doUndo, doHint, doShake and press do nothing while the last walk is on, and the Undo button follows.

7. low: The final pocket note on Pile 79 is never displayed when the pile is completed
   Done: The last pocket note is shown on the last card.

Also new and not seen by you: buttons act on pointerup through tapped() in place of click; a press that moves more than 26 px is called off; a note's words are spoken when it is found.
