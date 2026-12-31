This is the second round for The River Keeps the Change, a browser game for a phone held upright and for a laptop. You played the version before, and reported that in WebKit 24 sideways swipes on the phone, and 8 wide drags on the laptop, left the pan nearly full, while Chromium washed it clean. The builder has no WebKit and could not see this happen, so this round is only about that.

The copy you get has a black line of numbers at the bottom, added for this check: the grains left in the pan, two clocks, pictures drawn a second, how many times the finger went down, moved, went up or was cancelled, and the furthest tilt. It is not part of the game. Do not report it.

Do each of these on a fresh start (a new session name, so that nothing is saved from before), and write down the whole line of numbers before the first stroke and after the last one, with a picture of both:

1. Phone, WebKit: the same 24 swipes as before, `swipe:50,580,340,580` and `swipe:340,580,50,580` in turn.
2. The same with `wait:300` after each swipe.
3. The same with `wait:800` after each swipe.
4. Laptop, WebKit: the same 8 drags as before, then 8 more with `wait:300` after each.
5. Phone, Chromium: number 1 and number 2 again, to compare.
6. Phone, WebKit: no strokes at all, only `wait:5000`, to see whether the clocks and the pictures a second go on.

If the pan finishes before the strokes are done, say after how many. If your tool can draw a slower swipe, or hold the finger down and go back and forth, do that too in WebKit and say how.

Put every line of numbers in the notes, word for word, one test to a line. Report a finding only if the pan still washes much worse in WebKit than in Chromium, with the numbers, and say what you think they show. Say what you could not do.
