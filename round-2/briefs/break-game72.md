This is round 2 for Five People, One Umbrella. In round 1 you reported the findings below. Under each is what was done.

- **high: Leaving and returning to the app silently freezes the street with no pause screen and swallows the first tap**
  Steps: On a phone, start Street 1, swipe right to walk along the street, switch away to another app (leave) for 5–15 seconds, then switch back (return) and wait without touching the screen. What I saw: The rain animation and spinning buttons continue, but the group, progress bar, and wetness meters remain completely frozen indefinitely (tested for 6 seconds while walking and 32 seconds while standing still), with no 'Under a doorway' pause overlay or resume prompt. When I then tapped a friend's portrait to pass the umbrella, that tap was swallowed just to unfreeze the street and did not pass the umbrella. What I expected: Returning to the app should either resume smoothly or display the 'Under a doorway' pause screen so the player knows the walk is paused and can tap 'Walk on'.
  Done: Returning to the page: a sign now says 'Touch to walk on', and the first tap on a friend throws.

- **high: Opening attract loop has no title or start cue and tapping it drops you mid-street with 0 buttons and wet friends**
  Steps: Load the game fresh on a phone or laptop, wait ~8 seconds without touching anything, then tap the screen to begin playing. What I saw: There is no title, no 'Play' button, and no sign that the opening scene is an automated demo; it shows the full live HUD, pops up '+1' over buttons while leaving the counter at 0, and abruptly resets to 0% every ~11 seconds. When I tapped at ~8 seconds, live play took over mid-street at ~30% progress (and up to ~40% if tapped later) with 0 buttons (all earlier buttons on Street 1 were skipped/lost) and several friends already partially wet. What I expected: A clear title/start prompt (or distinct attract state), and tapping to play should always start Street 1 cleanly from 0% with dry friends and all buttons intact.
  Done: The opening shows the game's name instead of the counter and bar. Starting from the picture on screen is kept on purpose: friends start dry, with a few dry seconds.

- **medium: Swipe-to-walk hint sits directly over the bottom portrait buttons, misleading newcomers into only tapping portraits**
  Steps: Start Street 1 fresh on a phone, tap to take control, and watch the tutorial hand-and-ring hint without swiping. What I saw: The animated hand and ring move back and forth directly over the five circular portrait buttons at the bottom of the screen. As a new player, I interpreted this as 'tap a portrait'; tapping portraits does pass the umbrella, so I kept tapping portraits while the group stood completely still and everyone outside the umbrella slowly soaked. What I expected: The drag/swipe-to-walk hint should appear on the street/sidewalk area well above the portrait buttons (with a clear horizontal drag direction) so it cannot be mistaken for a portrait-tap prompt.
  Done: The slide hint is now high on the houses, away from the heads.

- **medium: Pause and menu ('Under a doorway') is hidden behind the wooden progress bar with no button icon or affordance**
  Steps: Play any street (or reload a saved game on Street 2) on phone or laptop and look for a way to pause, restart, or open Friends, Umbrellas, Album, or Town. What I saw: Only the top-right Sound button is visible as a control. There is no pause or menu icon anywhere on the HUD, and no DOM button for it (though Escape opens it on laptop). Only by tapping directly on the wooden progress bar did I discover it opens 'Under a doorway'. After reloading on Street 2, there is no obvious way to visit the menus without finishing the street. What I expected: A clear pause/menu icon (such as a small pause or doorway button) on or beside the top bar so players immediately see how to pause or open menus.
  Done: A round pause button sits beside the sound button.

- **low: Mindlessly spamming umbrella passes (1–5) trivially wins Street 1 with all five friends dry**
  Steps: On a laptop, start Street 1, drag right to walk, and repeatedly press keys 1, 2, 3, 4, 5 every ~400 ms all the way to the bakery door without looking at who is wet. What I saw: Because the umbrella flies and dries friends so quickly, blind key-spamming effortlessly reached the door with 'All five dry' and 17 buttons collected. What I expected: Rapid unfocused tossing should leave friends exposed in flight or have a brief catch/cooldown rhythm so spamming keys is not an easy optimal strategy.
  Done: Left: blind throwing wins only the gentle first street; it never won on eight later streets in 20 walks each.

- **nit: Album moment toast banners overlap the wooden progress bar while fading out**
  Steps: Trigger any album moment toast during a street (such as 'All five' on Street 1 or 'Room for one more' on Street 3) and watch it dismiss. What I saw: As the toast banner fades out, it slides upward directly on top of the wooden progress bar and umbrella marker. What I expected: The toast should fade out cleanly below the top HUD bar without overlapping it.
  Done: The notice no longer slides over the bar.

Play it again on a phone and a laptop. Check each fix, then try to break what changed: leaving and coming back, the pause button at any moment, sound during the opening, the first press. Get further along the streets than last time if you can.

Say for each finding: fixed, not fixed, or made something worse. Then report new faults, worst first, with the exact steps. Do not repeat what was left on purpose unless you can show it does real harm.
