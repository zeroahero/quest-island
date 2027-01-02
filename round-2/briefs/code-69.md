# Check the fixes in the code of a small word puzzle

You read `game/index.html` in round 1 and reported nine faults. Here is what was done about each. Check in the code that each one is really gone, and that the change brought nothing new that is wrong. Then look once more at everything to do with saving, because it changed most. You read; you change nothing.

1. **Two tabs overwrote each other.** `save()` now joins in what another tab has stored (`share()`): streets done, stars, the book, the ending, half-done streets, the day.
2. **`wayHome()` ran again and again while drawing.** `way()` keeps the answer for each state of the street. `good()` uses it.
3. **Today's street was lost by a reload.** `M.cur.t` holds the day, and `home()` goes back to it, also when its quarter is still shut.
4. **A clock before 1970.** `todays()` no longer uses a negative place in the list.
5. **`showStart()` twice.** The second call does nothing.
6. **Keyboard and screen reader.** The arrows, the pavement and take back are spoken through `#live`. An open page takes the focus, everything behind it is `inert`, turning a page keeps the focus, closing gives it back.
7. **Take back was lost by a reload.** Every half-done street is kept in `M.mid` with up to 40 moves to take back, and checked before use.
8. **A late timer on a shorter street.** It now belongs to the street it was started on.
9. **The win sound after `pause()`.** It is not started while paused.

Also new: three words added to those that are never repeated back; after one of two letters is placed, the other is picked up by itself; letters left over line up to spell who comes.

**Rules it must keep:** nothing a player did is ever lost; no street gets stuck; damaged or blocked storage never stops the game; silent and saving nothing while it plays itself; nothing from the internet, no `eval`, workers or frames.

**Report** for each of the nine: gone, partly gone or still there, and how you know. Then any new fault, with the line, how it happens, what the player notices and how bad it is (high, medium, low).
