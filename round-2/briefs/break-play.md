This is round 2 of Hollowlight Camp. Last round you reported the findings below, and changes were made. Play it again, on a phone and on a laptop, starting from a fresh game.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

break-play: 6 findings. Played Hollowlight Camp on upright phone (Chromium and WebKit) and laptop (1280x800), reaching Fire level 2, surviving Night 1 (including the Hush and gloamlings) to the Dawn 2 gift picker, exploring all Book tabs, ending trips into the Cabin upgrade/class hub, and testing leave/return, reload, virtual keyboard, and window resizing. Did not reach Night 2–6, rescuing a lost friend back to camp, completing a camp build, the Night 3 big visitor / Heart lantern pieces, or Whispering woods.
  high: Pause -> End this trip -> Trip over / Cabin:? Infinite Spark farming by immediately ending a 0-second trip
    1. Start a fresh trip (Day 1, Fire level 1, 0 / 7 wood) without moving. 2. Open Pause (button or Escape), tap 'End this trip', then tap 'End trip'. 3. Observe the 'Trip over' screen awards 'Fire level (1) +2' -> 'Sparks earned: 2'. 4. Tap 'Play again now', immediately open Pause -> 'End this trip' -> 'End trip' again, then tap 'Spend sparks'. Saw: Cabin now shows 4 Sparks (gaining +2 Sparks every ~2 seconds indefinitely with zero gameplay), allowing a player to unlock all permanent Upgrades and character classes without playing. Expected: Ending a trip at the starting Fire level 1 with no progress should award 0 Sparks.
  medium: Pinewood southern border (Fire level 1):? Locked biome label ('Reedmarsh / Opens at fire level 2') is nearly unreadable
    1. On Day 1 at Fire level 1, walk south through the pine trees toward the dark willow treeline. 2. Look at the biome lock label drawn over the willow trees. Saw: 'Reedmarsh / Opens at fire level 2' is rendered in faint, dark, semi-transparent grey directly over dark willow foliage and mist, making it barely legible on a phone screen. Expected: High-contrast text or a dark pill/backdrop so players can clearly read the biome name and unlock requirement.
  medium: Camp clearing (dashed build circles):? Standing on an unaffordable camp build circle gives zero feedback on what it builds or costs
    1. Open Pause to read 'Stand still on a circle in camp to build.' 2. Walk onto any dashed camp circle while carrying fewer resources than it requires (e.g., standing on the bottom-right circle with 4 wood, or the left lantern-post circle with 0 resources) and stand still for several seconds. Saw: Nothing appears — no structure name, no description, and no resource cost; circles only turn solid yellow once you happen to carry enough materials. Expected: Standing on or approaching any build circle should display what it builds and its required resource cost (highlighting what is still missing).
  low: Pause -> Book -> Keepsakes (laptop 1280x800):? Bottom hint bar overlaps the next row of Keepsake cards
    1. On a laptop (1280x800), open Pause -> Book -> Keepsakes. 2. Look at the bottom of the modal where 'Tap a keepsake to read about it.' sits. Saw: The floating hint box overlaps the next biome heading and the top/bottom edges of the next row of '?' keepsake cards behind it. Expected: The scrollable keepsake list should end cleanly above the bottom info box without clipping headings or cards behind it.
  low: Opening prompt on laptop (1280x800):? Laptop opening prompt only says 'Drag to move' and hides keyboard controls in Pause
    1. Launch the game on a laptop (1280x800). 2. Read the opening banner at the top of the screen. Saw: It says 'Drag to move. Carry your logs to the fire' with no mention of keyboard controls; WASD/Arrow keys, Shift (walk softly), and Space (flare) are only revealed if the player opens the Pause menu. Expected: On laptop/desktop, the opening prompt should mention WASD or arrow keys alongside dragging.
  low: First-launch HUD (phone and laptop):? Key HUD gauges (day clock ring, lantern battery bar, resource icons) are unlabeled on first launch
    1. Launch the game fresh on phone or laptop. 2. Inspect the top HUD bar. Saw: The top-left circle ('1' with a yellow arc) has no sun/day label, the cream pill bar next to the hearts has no lantern icon (its purpose only becomes clear when it drains on Night 1), and the tin-can and blue-orb counters have no labels until discovered. Expected: Small clear icons (e.g., sun/moon on the clock, lantern icon on the battery bar) or brief first-time cues so new players immediately understand each gauge.

# What was done about it

## break-play
- Sparks for ending a trip at once: fixed. The starting fire level pays nothing. The bonus for starting the night early is now paid at dawn, because it could be repeated in the same way.
- Locked wood sign hard to read: fixed, bright text on a dark plate.
- Build circles say nothing: fixed. The card opens when you are beside a circle as well as on it, and says what it builds and what is still missing.
- Keepsake hint covers the list: fixed, it has its own place under the list.
- Keyboard not mentioned on a laptop: fixed in the first hint, the walk softly hint and the flare button.
- Gauges without labels: fixed. Sun or moon on the clock, a lantern on its bar, a flame and an arrow on the two fire bars, and one short note the first time tin or glow is picked up.
