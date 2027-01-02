This is a third look. Below is what was reported last time and what was done about it. Check each one: is it really mended, and did the mending break anything else? Then look for anything new of medium weight or more in what changed. If all is well, say so plainly.

1. high: pointerdown sets fin without pointer capture during the demo or ending screen
   Done: fin is only set when the bed can be pressed or the demo runs, and the pointer is captured at once in both cases.
2. medium: tapped() falls through to the click handler after a long drag on the same element
   Done: every pointerup that began on the button sets upAt, so the click after it never counts.
3. medium (from a player): the demo had eaten most of the first pile when a new player took over
   Done: demoEnd() undoes the demo's moves, so the same pile comes back whole. The coat under the finger is lifted only if it is free in the whole pile.
4. low (from a player): a pile laid for a wide window is small in a tall one
   Done: shake() takes the screen's shape and lays the pile for it when that differs. Turning the screen alone does not lay it afresh, on purpose: that would take Undo away.
5. low (from a player): the book's tabs jumped between pages
   Done: the top edge is the same for every tab.
6. nit (from a player): nothing said that the lamp and the shaking cost the brass button
   Done: the first press ever on each only tells what it does (told(), S.told), unless help was used already or nothing fits any more.
