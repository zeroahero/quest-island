You played Lost and Legged before and reported what is below. It has been changed since. Check each one again in the new version, on a phone and on a laptop, the same way you found it, and say for each: gone, still there, or replaced by something else.

Then play on, further than last time if you can: hall 2 and later, thieves, tools, a hall change. Report only what is new, with exact steps, what you saw and what you expected. Try swipes up from everywhere, at any moment: they must cost the player nothing.

## Your findings, and what was done

1. (medium) Swiping up from the Dash/Shutter button immediately triggers Dash or slams the Shutter
   On a phone (390x844), start a vertical swipe-up gesture on the bottom-right action button (swipe from 341,762 to 341,300), both while standing outside the bay (Dash) and while inside the bay (Shutter). What I saw: the button fires immediately on touch-down—dashing the porter onto the carousel or slamming the bay shutter shut and consuming its cooldown—even though the finger swiped up to leave the feed. What I expected: a vertical swipe-up gesture to leave the game should not activate Dash or waste the Shutter cooldown.
   **Done:** Fixed. Dash, Shutter, the tool, the book and the board act when the finger lifts (or after it has rested a quarter of a second). A swipe does nothing. The same holds for a dash or slam begun by a tap in the hall.

2. (medium) Book tab bar jumps vertically by up to ~520 px when switching tabs
   Open the Book on a phone (or laptop) and switch between Tags, Work, Me, and My bay. What I saw: the modal resizes its height to fit each tab's content, causing the tab strip to jump from y=40 (Tags) and y=66 (Work) down to y=353 (Me) and y=560 (My bay) on phone (and from y=40 to y=241, then y=292 after sending off a case, on laptop). Tapping across tabs in sequence makes subsequent taps miss the tab bar and hit the dimmed backdrop. What I expected: the Book modal to keep a consistent top/tab-bar position across tabs so switching tabs does not move the controls under the player's finger or mouse.
   **Done:** Fixed. The book has one height for all tabs.

3. (medium) Upgrade pads give no label or tooltip before draining your brass
   Tap or walk onto any of the four upgrade pads around the player's red bay (14, 25, 30, or 40 brass) with 0 brass or with partial brass. What I saw: no name, tooltip, or description ever appears for any of the four icons, and if you have any brass, stepping onto a pad immediately starts draining your brass into it as partial payment; you only learn what an upgrade does after paying for it completely (e.g., 'One more spot!' after spending 14 brass). What I expected: tapping or stepping near an upgrade pad should show a short label explaining what it upgrades before spending brass.
   **Done:** Fixed. A paper tag names the stand and what it does as soon as you head for it, with or without brass.

4. (medium) Porter can get caught in a repeated bump/stun loop inside Pim's bay
   Walk into Pim's blue bay (top-left) while Pim is inside, lift one of Pim's cases, then tap your own bay at the bottom to escape. What I saw: the porter tried to walk straight down into Pim inside the curved bay rail; Pim repeatedly bumped and stunned the porter (stars, puff of smoke, 'Sorry! Sorry. Sorry.'), trapping the porter at the back of Pim's bay across multiple seconds and even after leaving and returning to the app. What I expected: after being bumped, either brief knockback/invulnerability or pathing out through the bay opening so the player is not repeatedly stun-locked inside a rival's bay.
   **Done:** Changed. If you are caught inside a bay you are thrown out through its mouth. Lifting a case with its owner next to it is still meant to fail.

5. (low) Swiping up from the Book button causes the next tap on it to be ignored
   On a phone (390x844), start a vertical swipe-up gesture on the bottom-left red Book button (swipe from 44,769 to 44,300), then wait 500 ms and tap the Book button normally (44,769). What I saw: the swipe-up did not open the Book, and the very next normal tap on the Book button was also ignored; a second tap was needed to open it. What I expected: a normal tap on the Book button after a cancelled swipe-up should open the Book on the first try.
   **Done:** Could not be reproduced in Chromium. The button no longer depends on the browser's click, so please try it again.

6. (low) Transfer doors give no feedback when walked into or tapped without a ticket
   Walk to the top of the hall so the 'TRANSFER' double doors scroll into view, stand directly in front of them, and tap/click on the doors (640,100 on laptop) while having fewer than 600 brass. What I saw: nothing happens—no tooltip, message, or visual bump. What I expected: a brief hint such as 'Ticket: 600 brass' so players who explore up to the doors immediately understand how to use them.
   **Done:** Fixed. The doors now say what the ticket costs.
