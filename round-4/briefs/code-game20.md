You reviewed Exit, Pursued by a Rook, and this is what you found. Each finding was answered as written below it. Check in the new version whether each one is really solved, and whether the change broke or worsened anything near it.

1. (high) Opening the Playbill and reloading, hiding, muting or dressing wipes the scene in progress
   What was done: freeze() now keeps the scene while the playbill is open.

2. (medium) Keyboard board controls fail while a button has focus
   What was done: Arrow keys take the focus off any button.

3. (medium) The singer's audition repeats its first puzzle as its third
   What was done: It uses another one, and test/check.mjs now fails on any repeat.

4. (medium) Trapdoor countdown is wrong where tomatoes fall as well
   What was done: until() is asked for each part of the stage by itself.

5. (medium) The risk sign ignores trapdoors, tomatoes, waves and the turntable
   What was done: landing() follows the actor through what the stage does after the move; not standing any more counts as a risk.

6. (low) Taking a Lead who has a second hat plays the full win
   What was done: It is now its own, smaller moment ('Hat off!'), and is not counted as a win.

7. (low) The Understudy can swap onto an open trapdoor
   What was done: Not possible any more.

8. (low) A swipe that starts on an actor clears the bench choice
   What was done: letGo() puts the bench choice back.

9. (low) A Bear taking both rival Leads at once is refused while your Lead is in check
   What was done: It counts as the winning move.

Since you read it, two things are new: an actor can be dragged (`down`, `move_`, `up`, `letGo`, `home`), and the past moves of a fight are saved (`freeze`, `thaw`). Read those parts as well.

Report only what is not solved or is newly wrong, worst first, with the exact steps and what a player sees. Say what you checked and what you did not.
