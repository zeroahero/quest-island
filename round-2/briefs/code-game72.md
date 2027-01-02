This is round 2 for Five People, One Umbrella. In round 1 you reported the findings below. Under each is what was done.

- **high: Walking velocity persists into the umbrella boat on touch, tipping it automatically**
  On a touch screen, slide sideways to start walking and lift your finger (the friends keep walking with wv and S.inp[0].v non-zero). When they walk into any flood (Streets 20-23 or Storms 3-5), case 'flood' creates S.boat without clearing wv or S.inp[p].v. Once the 1.2 s boarding animation ends, sail() (line 271) reads that leftover walking speed as a constant lean, immediately tilting the boat to full angle, taking on water, and capsizing it in under 4 seconds with no finger on the screen. The same happens if the player drags across the flood entrance and then lifts their finger, because p.b was captured as 0 when the drag began (line 648), so pointerup (line 649) does not reset walkV(0).
  Done: The slide starts afresh at the water and at the shore (events 'boat' and 'ashore', and the rules clear the walking value).

- **medium: Muting or unmuting during the opening demo is reverted on the first press and leaves the sound button icon inverted**
  While the opening demo is playing (DM is active and B points to a temporary copy, line 672), tap the sound button (#snd, line 659) or press M (line 654). setMute() mutates only the temporary demo B.mute, updates the button icon via drawSnd(), and skips save() because DM is truthy. On the first press to start the game, demoOff() (line 675) restores B from DM.B without transferring mute or calling drawSnd(), so the player's mute toggle is undone while the sound button and its aria-label continue showing the opposite state until clicked again.
  Done: The sound setting made during the opening is carried over.

- **low: Walking backwards after crossing a flood lets the party walk on water and teleports them back to the start of the flood**
  After finishing a flood section and hopping ashore (line 279), the flood entry in S.T is never marked done and case 'flood' (line 235) only checks h.x > t.x - 6 without checking h.x < t.x1; it only avoids re-triggering immediately because things() (line 220) skips items with t.x - cx < -700. If the player walks left back toward the flood, they walk ~210 units across the right end of the water until t.x - cx >= -700, at which point case 'flood' triggers again and teleports everyone ~700 units backwards to t.x + 34 to sail the flood a second time.
  Done: A crossed river is marked done, and nobody can walk back into it.

- **low: pointercancel unfreezes a game paused by returning from another tab or app**
  When returning to the game after switching tabs or apps, resume() (line 683) sets frozen = true so the street waits for an intentional move. A touch start in down() (line 647) saves p.ice = frozen and sets frozen = false; if the gesture is cancelled by pointercancel, cancel() (line 650) clears the pointer without restoring frozen = true (unlike vertical swipes in move(), line 648). As a result, a cancelled touch unfreezes the street and lets rain and hazards run.
  Done: A cancelled touch leaves the street standing still.

- **low: Hiding the tab while Player 2 is holding P leaves Player 2 stuck running forward**
  With a second player joined via P, hold P for more than 190 ms so frame() (line 681) sends send('v', 10, 1). If the browser tab is hidden before P is released, pause() (line 682) clears keys = {} without sending send('v', 0, 1). After resuming and unfreezing, Player 2's friend continues running right at full speed until Player 2 holds P for more than 190 ms and releases it again.
  Done: Leaving the tab lets go for the second player.

Read game/index.html again. Check each fix by following the code, look for anything the changes broke, and report anything serious missed in round 1.

Say for each finding: fixed, not fixed, or made something worse. Then report new faults, worst first, with the exact steps. Do not repeat what was left on purpose unless you can show it does real harm.
