You looked at Mouse O’Clock in round 1. This is round 2, after the fixes.

Play it again on a phone (390x844 and 360x640) and a laptop. Try each finding below again and say whether it is gone. Then play as far as you can, past the first hour and into the second day and the post loft, and report what is confusing, stuck, unfair or broken. Say above all where a newcomer would not know what to do, since there are no instructions any more.

What else changed since then: the game will sit in a feed where a swipe up leaves it, so nothing in it uses an up or down drag and nothing scrolls. Small games are played with taps, holds and sideways slides. Nobody is greeted with instructions: a hand shows the first move, and words appear only after some seconds without a touch.

Your findings and what was done:

1. (medium) Tower tutorial banner pops up inside Stir and completely covers the speed gauge
   Steps: Start a new game on phone (390x844). Tap the pendulum (215,400), wait ~1s until the red arrow points at the stove pot, and tap the stove (267,600) to enter Stir. Wait ~1-1.5s inside Stir. Saw: The tower banner 'It ticks! Now supper. Tap the stove.' appears at the bottom of the screen on top of the Stir minigame, completely covering the speed bar and green zone beneath 'Gently', and stays visible even over the 'That's the way' win overlay. Expected: Entering a minigame should cancel or hide tower tutorial banners so they never cover active minigame UI.
   Done: Fixed. The banner is gone.

2. (medium) Baby-naming sheet frequently ignores the first tap on a name button on phone
   Steps: On phone (390x844), finish the intro Stir and Feed minigames so the 'What shall we call the baby?' sheet opens with 6 name buttons. Wait until the buttons are fully visible (even 1+ second after appearing), then tap a name button (e.g. top-left at 79,695). Saw: In 7 of 11 phone runs, the first tap landed directly on the button element but did nothing, leaving the naming sheet open with no visual feedback until a second tap was made. Expected: Tapping any visible name button should select the name and close the sheet on the first tap.
   Done: Not reproduced: 12 of 12 first taps worked in a phone-sized browser, at 30 to 1200 ms after the sheet opened. The sheet was also rebuilt since (it no longer scrolls). Please try it again, several times.

3. (low) Top bar 'Hour 1 can be mended. Tap to go there' gives no visible feedback when the red wheel is already in view
   Steps: Earn 16+ crumbs from a Cook shift so the top goal bar changes from 'Hour 1: 8 of 16 crumbs...' (which opened The Clock modal when tapped) to 'Hour 1 can be mended. Tap to go there'. With the bedroom and red gear wheel already visible on screen, tap the top bar (195,82). Saw: Nothing visibly happens—no modal opens, the camera does not move, and the red wheel does not pulse or highlight, making the button feel broken. Expected: Tapping the bar should open the Hour 1 mending sheet (or The Clock modal) directly, or visibly highlight the red wheel.
   Done: Fixed. Tapping the bar opens the Hour 1 sheet.

4. (low) Hour 1 Clock and mending sheets reference 'Moon painter rank 1' before the Moon Room exists
   Steps: After naming the baby, tap the Hour 1 goal bar (or tap the red gear wheel once you have 16+ crumbs) to view Hour 1 details. Saw: Both The Clock modal ('Moon painter rank 1: each rank takes 8% off.') and the Hour 1 mending sheet ('Moon painter rank 1 · every rank takes 8% off the price.') mention a Moon painter rank discount even though only Cook is unlocked and the Moon Room does not open until Hour VII. Expected: Hide the Moon painter discount line until the Moon Room/job is unlocked (or rank > 1) so early players are not confused by an unseen job.
   Done: Fixed. The discount is named only once that job is open.

5. (low) Feed minigame can be cheesed by parking a full spoon on the baby's closed mouth
   Steps: Enter Feed ('Scoop, then wait for an open mouth.'). Drag the spoon from the bowl directly onto the baby's closed mouth (195,505) and release, then wait ~1-2s without moving it. Saw: A red ring flashes and a drop spills on the cheek, but the spoon remains full right over the mouth and automatically feeds the baby as soon as the mouth opens, bypassing the timing mechanic. Expected: Bumping a closed mouth should knock the spoon away or empty it so the player must wait for an open mouth.
   Done: Fixed. A closed mouth knocks the spoon back.

6. (low) Tapping X during a multi-task shift immediately discards completed tasks without confirmation
   Steps: Start a 3-task Cook shift ('Porridge with a hat on — Three small tasks. 3 hours'). Complete Task 1 and Task 2, then on Task 3 of 3 tap the top-right X ('Leave this game') button (359,31). Saw: The shift immediately closes with 'Left it for later. No time was used.', discarding all progress from Tasks 1 and 2 with no confirmation dialog. Expected: Ask for confirmation before abandoning a multi-task shift once at least one task has been completed.
   Done: Fixed. With one task or more done, the cross asks for a second tap.

7. (nit) Minor text overlaps in Rock minigame prompt and hungry mouse speech bubble
   Steps: (1) Tap 'Mend it' on Hour 1 to enter the Rock minigame and look at the centered 'sway with me' text. (2) Let Food drop low (e.g. 22) and look at the mouse's 'grumble' bubble in the tower. Saw: In Rock, the vertical brass pendulum rod draws directly over the 'w' in 'sway with me'; in the tower, 'grumble' touches the left and right edges of its oval speech bubble. Expected: Keep prompts unobscured by foreground rods and add slight horizontal padding inside speech bubbles.
   Done: Fixed. The caption is gone and the bubble is larger.

Report only what you saw or traced yourself, with exact steps, worst first. Say what you did not reach.
