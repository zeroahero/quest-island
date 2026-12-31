Play Sorry About the Town, a browser game for a phone held upright and for a laptop.

First, play for about three minutes on a phone the way someone would who has just been handed it. Write down, in order, what you thought you were meant to do, when you were unsure, and when you first felt you had done well.

Then play for as long as you usefully can, on a phone and then on a laptop, and try to break it. Go wherever it lets you go, in any order, at any speed, with fingers, mouse and keys, and leave and come back.

Report anything that stops, misleads, traps or annoys a player, anything that loses progress, and anything that feels unfair or dull. For each: the exact steps to see it again, what you saw, what you expected, and a picture when it helps. Rank them, worst first. Say how far you got and what you did not reach.

This is a second look. Below is what you reported last time and what was done about it. First check each of these in the game as it is now, and say for each whether it is right. Then look again, as before, at the whole, above all at what the changes may have broken. Report only what is wrong now.

1. (high) Reloading while the growth part-picker modal is open permanently loses your growth bar and part choice
   Last time: Steps: On a phone (or laptop), play Day 1 on High Street and tap right repeatedly until the 4 cm ruler fills completely and the 3-card part picker (Spring legs / Horns / Shell) opens (note the ruler already wraps to ~10% overflow behind the modal). Reload the page without tapping a card. Saw: The part-picker modal disappears, the creature is still 4 cm with its eggshell and no body part, and the ruler remains at ~10%—losing ~100% of the earned growth and the upgrade choice entirely. Expected: Reloading should either reopen the pending part-picker modal or keep the 4 cm ruler full so the player
   What was done: Fixed. The growth is paid for only when a part is chosen. After a reload the three cards come back, and going to bed in between loses nothing.

2. (medium) Moon ('Go to bed') button stops responding if you swipe to walk before taking your first bump of the day
   Last time: Steps: Start Day 1 on High Street (or start Day 2 in The Allotments) with 0 moves spent. Swipe horizontally across the screen to walk/look around without tapping to bump, then tap the top-left moon button ('Go to bed'). Saw: Nothing happens at all—neither the Upper Thimble map nor the 'Call it a day?' prompt opens, leaving the button dead until you spend a bump. (By contrast, tapping the moon before swiping opens Upper Thimble, and tapping it after a bump opens 'Call it a day?'.) Expected: Tapping the moon button after walking with 0 moves spent should still open Upper Thimble (or 'Call it a d
   What was done: Fixed. It happened when the tap came right after a quick swipe: the browser then swallows the first click. Every button now answers when the finger lifts on it.

3. (medium) Part-picker cards reference 'The big one' before teaching how to do it, and the post-pick swipe hint only walks
   Last time: Steps: Start fresh on a phone and tap right as shown by the opening pointing-hand hint until the 4 cm ruler fills. Saw: Two of the three starter part cards ('Spring legs: The big one is a leap' and 'Shell: The big one rolls and rolls') ask you to choose based on 'the big one' before the game has ever introduced a second move. Only after picking a card does a horizontal drag hint appear, and dragging horizontally across the phone screen only walks the creature along the street without bumping or triggering a leap. Expected: Teach how to perform 'the big one' before presenting upgrades that modi
   What was done: Fixed. The drawn hand now shows holding right after the first tap, before the first growth, and sliding comes last. The cards say 'Hold and let go: a big leap' instead of 'the big one'.

4. (low) Reloading on THE THIMBLE TIMES newspaper or mid-crane minigame silently discards the evening's Lend-a-paw reward
   Last time: Steps: Take one or more moves on Day 1, tap Go to bed -> Bedtime to open THE THIMBLE TIMES (or pick a 'Lend a paw?' card and drop a piece in the crane minigame), then reload the page. Saw: The newspaper and crane session are gone and the game reloads back at morning on High Street; ruler progress, Dares, and Album photos are kept, but the evening's 'Lend a paw?' perk and cheer opportunity are lost. Expected: Reloading on the end-of-day newspaper or crane minigame should resume the pending evening screen so mobile tab refreshes do not discard the reward.
   What was done: Fixed. The evening is saved: a reload on the newspaper or in the helping game comes back to the same newspaper, with the same offers. Once helped, the offer is used.

5. (low) Modals ignore Escape and backdrop clicks on laptop, and Upper Thimble has no Close/Back button
   Last time: Steps: On a laptop (1280x800), click the top-left moon button before a move to open Upper Thimble (or after a move to open 'Call it a day?'), then press Escape or click the dimmed backdrop. Saw: Neither Escape nor clicking outside closes the modal, and Upper Thimble has no Close/Back button—you must click a district tile to return to the street. Expected: Pressing Escape (and a visible Close/Back button on Upper Thimble) should dismiss modals on laptop.
   What was done: Fixed. Escape or a press beside the card goes one step back. The map has Back when it was opened from the street. In the evening the map has none, because that day is over. The growth cards, the newspaper and the ending wait for a choice on purpose.

6. (nit) Grammar error: '1 more cheers' instead of '1 more cheer'
   Last time: Steps: Earn 2 cheers (for example, complete 1 Dare and 1 'Lend a paw?' crane rebuild) so 1 cheer remains until the town's present. Saw: The 'A cheer!' modal reads '1 more cheers and they have a present for you.'. Expected: Singular '1 more cheer and they have a present for you.'.
   What was done: Fixed.

To see the later places at once, put this save in the page's localStorage under the name sorry-about-the-town-1 before the game's own script runs (an init script that sets it only once; set and then reload does not work, because the game saves itself as it closes). All seven places are open, a visitor waits at the Fair, and the ending comes in the evening after the great gate at The New Wall has fallen.

```
{"v":1,"born":1,"g":11,"pts":100,"own":["shell","bubble","wings","trunk","round","brow","rope","many","quills","spring","horns","stomp","mole","antler"],"on":{"feet":"mole","head":"antler","back":"quills","tail":"rope","tummy":"round","mouth":"bubble"},"lv":{"street":6,"allot":4,"rail":1,"harbour":1,"fair":3,"hill":5,"wall":2},"day":22,"hearts":25,"helps":{"barrels":3,"piano":3,"tower":2,"rockets":3,"matt":1,"string":3,"lamp":1},"dares":{"c4":1,"post":1,"lamps":1,"clock":1,"bank":1,"tower":1,"c6":1,"glass":1},"kids":[],"album":[],"pairs":["The flying saucer","The bass drum","Tug of war","The cork"],"fin":1,"seed":90393,"tut":3,"best":10,"falls":1192,"sorry":0,"cut":null,"last":"fair","vis":{"cat":1,"mower":1},"end":{},"gift":4,"mute":false}
```
