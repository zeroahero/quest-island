You are reviewing the code of Flop Works, a small browser game in one file, game/index.html. Brave rag dolls test your silly inventions.

How it plays: tap inventions to set them off. Hold a floppy volunteer and they go up; slide sideways to carry or swing them, and let go. Hold an empty spot to make somebody in the air tuck and spin. Three judges mark the spin, the height and the mess.
In it: 8 rooms with their own rules, 32 inventions, 70 test orders, 37 pages in the flop book, 11 volunteers, 17 hats, 6 kinds of visitor, a Grand Demonstration in 5 acts, and jobs without end after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first tap plays, with no words of instruction in front, and the first success is easy.
- It lives in a feed where a swipe up or down means "next game". On touch, no stroke up or down is needed or does anything, nothing scrolls up or down, and a touch taken away (pointercancel) loses the player nothing.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, no long dry spells, a guarantee under every random find, and the odds shown are the real ones.
- Something not reached yet is always in sight.
- A run ends cleanly, and the next never starts by itself.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- Slapstick only: no blood, wounds, pain, weapons or begging.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.

This is a second look. Below is what you reported last time and what was done about it. First check each of these in the game as it is now, and say for each whether it is right. Then look again, as before, at the whole, above all at what the changes may have broken. Report only what is wrong now.

1. (high) Leaving Acts 1-4 overwrites the player's Grand Hall layout with the act's preset stage
   Last time: Enter Act 1, 2, 3, or 4 of the Grand Demonstration (which loads preset stage inventions into s.items while s.R.id is 'hall'), then leave via 'Take a break' or by switching rooms in Rooms. goRoom() calls endAct() before arrive(s, id), clearing s.demo to null before arrive() calls keepLay(s) (line 626). Because s.demo is already null, keepLay()'s guard (line 578) does not fire and s.m.lay.hall is overwritten with the act's preset items—wiping any custom Grand Hall / Act 5 machine and leaving unowned act props (e.g. Trampoline, Pillow Mountain, Bubble Trumpet) in the Hall until reload.
   What was done: Fixed: goRoom keeps the layout before the act ends (keepLay, then s.kept).

2. (medium) Stomp Button fails to credit standing-volunteer stomps and manual taps
   Last time: Place a Stomp Button next to another invention and let a standing volunteer walk onto it when no show is running. stomp.step calls tapItem(s, i, 1) while both s.show and d.fl are null, so neither s.show.stomp = 1 (line 411) nor credit(s, d, i) runs (s.stompT is set on line 411 but never read). When the linked machine fires 0.12 s later and starts the show, 'stomp' is missing from S.hits and S.stomp is falsy, so order s9 ('Let someone set off the Stomp Button') does not complete. Likewise, tapping the Stomp Button manually to start a 4-item chain never adds 'stomp' to S.hits, preventing Flop Book page 'One Tap Wonder' (line 554) unless a volunteer already mid-flop lands on it; conversely, tapping the Stomp Button during any active show sets s.show.stomp = 1 and completes s9 without any volunteer touching it.
   What was done: Fixed: stomped() records who pressed. A volunteer on it counts for s9 and joins the hits, also when it starts the show. A finger on it counts for One Tap Wonder only.

3. (medium) Resting or swapping volunteers in Act 5 never removes them from the stage
   Last time: Start Act 5 ('Everything at Once', where s.demo is truthy and Crew changes are allowed), open Crew, and tap a volunteer to rest them or swap in another. crewSheet updates s.m.crew and calls crew(s) (line 1174), which spawns new volunteers and then runs s.dolls = s.dolls.filter(d => L.includes(d.id) || s.demo). Because s.demo is truthy, rested volunteers are never removed from s.dolls: Crew shows them as 'Resting' and caps the count at 5 of 5, while all previously active volunteers stay on stage, letting the player accumulate every unlocked volunteer on the floor at once.
   What was done: Fixed in crew().

4. (medium) Judges discard an active player-run show if it began from an idle tumble after 15 s
   Last time: Wait more than 15 seconds without touching anything (judges nap with 'z z z') in a room where tumbles can start on their own (e.g. Bath House wet tiles, Nap Room Cuckoo Clock, Bun Bakery belt). When a volunteer slips or gets bumped, startFlop creates s.show with hands frozen to false (s.t - s.hands < 15). If the player immediately joins in—tapping inventions, throwing volunteers, or pulling the Act 5 lever—s.hands updates to s.t, but s.show.hands is never updated. When the show ends, judge(s) hits if(!S.hands){ev(s,'zzz');return} (line 608) and drops the entire show with no score, buttons, orders, tricks, or act progress.
   What was done: Fixed: judge() looks at whether hands came in during the show.

5. (low) A newly spawned parcel overwrites an uncollected parcel still on the floor
   Last time: Score 12+ points to drop a parcel into the room, then run another 12+ point show before tapping the first parcel. If the second show also triggers a parcel (via the 20% roll or the 7-show guarantee), line 622 unconditionally assigns s.parcel = {x:..., y:-30, t:0}, replacing the uncollected parcel and losing its hat or button reward.
   What was done: Fixed: no new parcel falls while one lies there; the guarantee waits.

6. (low) School class visitor bonus can unlock 'Full Marks' without three tens
   Last time: While the 'A school class looks in' visitor event (kids) is active, line 613 adds one judge's score a second time directly into S.sum (S.sum += v). A show scoring e.g. 8, 8, 8 (+8 class bonus = 32) satisfies S.sum >= 30 (line 559) and unlocks the Flop Book page 'Full Marks' ('30 points. All three tens.') even when no judge gave a 10.
   What was done: Fixed: the page asks for the three marks themselves.
