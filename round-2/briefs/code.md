You looked at Mouse O’Clock in round 1. This is round 2, after the fixes.

Read game/index.html and the diff. For each finding below, say whether the fix really holds, following the code. Then look for new faults the changes brought: small games that start by themselves, sideways slides, the leaves that replace scrolling, undoing a press after pointercancel, saves from the old version.

What else changed since then: the game will sit in a feed where a swipe up leaves it, so nothing in it uses an up or down drag and nothing scrolls. Small games are played with taps, holds and sideways slides. Nobody is greeted with instructions: a hand shows the first move, and words appear only after some seconds without a touch.

Your findings and what was done:

1. (high) Belt mini-games (chop, stamp, ding, hour) start frozen with no tap prompt and penalize the first tap
   Start any shift, neighbour task, or Hour 11 repair that uses the belt engine (chop, stamp, ding, or hour). TK.belt.init leaves t.on at 0 while placing the first item at x=330 (target at x=120), TK.belt.step returns early while !t.on, and TD.belt draws no start hand prompt. Because the instructions say to tap when a mark/letter/bell is under the knife/stamp/hammer, the player sees a motionless board that never moves if they wait; when they finally tap to start, tDown sets t.on=1 and immediately runs TK.belt.down with distance 210 > w, playing a dud sound and adding t.pen += 0.35 to their score penalty.
   Done: Fixed. Belts run from the start; a hand shows the tap until the first one.

2. (high) Tower mini-game starts frozen at a random offset and drops on the first tap, causing an unavoidable miss ~63% of the time
   Play 'Build a tower', Miss Loom's chapter 2, or The Crumb Fair festival. TK.tower.init sets t.ph = t.R() * 6 (random horizontal position between 72 and 288) while leaving t.on = 0, and TK.tower.step only swings the block when t.on is truthy. The block sits motionless at that random offset until the player taps; the first tap immediately invokes TK.tower.down and drops the block from that frozen position before it has ever swung. Whenever |sin(t.ph)| > 57.04/108 (~63% of seeds), the first block misses the base completely (t.lost++, penalizing the score by 0.13).
   Done: Fixed. The block swings from the start.

3. (medium) Steps mini-game (walk, dance) starts frozen with no visible rings and penalizes the first tap
   Play 'Practise walking', 'Dance in socks', Chimes rank 5, Colonel Clatter chapter 2, or Tolliver chapter 4. TK.steps.init places the first beat at t=1.5s with t.on=0, so tStep never advances t.T. Because TD.steps (line 705) only draws closing rings when n.t - t.T <= 1.3, no ring is visible while waiting despite the instruction 'Tap when the ring closes on the paw.' When the player taps the paw to begin, TK.steps.down immediately evaluates d=1.5 > w, playing a dud sound and adding t.pen += 0.25.
   Done: Fixed. It starts by itself; the first ring closes and waits on the paw until the first tap, which always counts.

4. (medium) Squeak mini-game (squeak, lamp, bug) spawns nothing until a blind dud tap
   Play any squeak/lamp/bug task (e.g. Post rank 3, Gears rank 3, Moon rank 3, or Wick chapter 1). TK.squeak.init leaves t.on=0 and TK.squeak.step returns early while !t.on, so nothing ever pops up even though the instruction says 'Tap what pops up.' The player must tap blindly on an empty board (triggering a dud sound) before targets begin spawning.
   Done: Fixed. Things pop up from the start.

5. (medium) Pressing Enter on a laptop keyboard gets stuck holding in pour, gears, trace, and polish mini-games
   Play pour, gears, trace, or polish using a keyboard and press Enter instead of Space. keyTask (line 811) accepts both Space and Enter to call tDown, but kup (line 807) only calls tUp for Space and keyMove (line 817) only calls tMove while Space is held. In pour, releasing Enter never stops pouring, overflowing the vessel; in gears, trace, and polish, arrow keys move the cursor without dragging/tracing/rubbing and releasing Enter never releases the held piece or tool.
   Done: Fixed. Enter now holds and lets go like Space.

6. (low) A 'Kind' grown-up child grants no next-generation heir bonus, unlike the other four traits
   Finish a generation whose grown-up child has 'Kind' as their top trait and move a new family in. While Bold (+25% walk speed, line 282), Funny (-30% cheer drop, line 284), Dreamy (+10% keepsake odds, line 293), and Clever (-12% mend cost, line 305) are all wired into heirIs(m, ...), 'kind' is never checked by heirIs anywhere in the simulation, so the new family receives no gameplay perk despite HEIRP.kind being displayed in the unpacking and crown dialogue.
   Done: Fixed. Kind: food and rest drop 20% slower, and the text says so.

7. (low) Moving in a new family fails to reset m.festd and Mr. Dawdle's chapter-3 hour baseline
   Move a new family in via nextFam (line 342). (1) m.day resets to 1 but m.festd (set to m.day in festDone, line 338) is not cleared, so when the new family reaches the same day number as the previous family's last festival (e.g. Day 12), isFest(m) && m.festd !== m.day is false and that season's festival is skipped. (2) If Mr. Dawdle's chapter 3 ('Mend one more hour of the clock') was already accepted (m.nb.snail.a === 1) with b.p set to the old family's m.hr (e.g. 5), m.hr resets to 0 while b.p stays 5, forcing the new family to mend 6 hours instead of 1.
   Done: Fixed. Both are reset for a new family.

8. (low) Flip mini-game initializes swipe history timestamp to 0 instead of t.T, dampening upward flicks after the first toss
   In the flip mini-game (Cook rank 2+), touch and flick upward after the first second of play. TK.flip.down sets t.h = [[y, 0]] instead of [[y, t.T]]. On the first move event, velocity divides by t.T (elapsed game time) instead of the gesture duration, and on the next move event the initial point is shifted out of t.h, causing short upward flicks to fail to register as a toss (tapping still tosses via up).
   Done: Gone. Flip is now a press to toss and a sideways slide to catch.

Report only what you saw or traced yourself, with exact steps, worst first. Say what you did not reach.
