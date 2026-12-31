This is round 2 of Duel for Rain. Last round you reported the findings below, and changes were made. Play it again, on a phone and on a laptop, starting from a fresh game.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

break-play: 8 findings. Played Duel for Rain on an upright phone (Chromium, WebKit, and reduced-motion) and on a laptop (1280x800, mouse and keyboard), reaching Rival 5 (Old Marrow, Fallow Green Leader) after defeating Pip Tansy, Bram Stook, Nell Quill, and Dov Hobbin, reaching Drizzle rank, unlocking Flaws, Skills, Build sets, Hard sky, and 2 dyes. Did not finish Old Marrow's two-phase fight or reach the remaining five regions (Windmill Rise, Salt Market, Lantern Lake, Thunder Works, Weather Court) or Long Storm.
  medium: Settings — How to duel:? All six telegraph legend icons in Settings are blank on both phone and laptop
    Steps: From the hub on either phone (390x844) or laptop (1280x800), tap the top-left Pause and settings button and view the 'How to duel' section. Saw: Every row ('Gold circle', 'Gold ring with a dot', 'Orange', 'Violet diamond', 'Blue triangle', 'Grey dashes') reserves an empty ~40 px square on the left with no icon rendered inside. Expected: Each row should display the matching coloured telegraph shape so players can visually recognize what each cue looks like in combat.
  medium: Combat — Fallow Green duels:? Blindly mashing tap or Space every ~250 ms defeats early Normal and Gentle rivals without timing parries
    Steps: Start a Normal duel against Bram Stook (or Gentle duels against Nell Quill or Dov Hobbin) and repeatedly tap the arena or press Space every ~220-250 ms while triggering Thunderclap whenever charged, without watching or timing the closing gold rings. Saw: Blind mashing defeated Bram Stook on Normal with high health remaining and beat Nell Quill and Dov Hobbin on Gentle (going untouched through the first half of Bram and Dov), because rapid blind inputs still catch parry windows and chip rivals down without punishing mistimed taps. Expected: Early or spammed taps during an enemy's windup should carry a recovery/lockout penalty so players must actually time parries instead of mashing.
  low: Mid-duel Pause — Laptop keyboard:? Pressing P pauses a duel, but neither P nor Escape resumes it
    Steps: On a laptop (1280x800), start any duel and press P to open the 'Paused' sheet, then press P again or press Escape. Saw: The duel remains paused; neither P nor Escape dismisses the pause sheet (even though Escape closes Settings on the hub), forcing keyboard players to use the mouse to click 'Keep going'. Expected: Pressing P again or Escape should resume the duel.
  low: Book — Goals (Your parry timing):? 'First duels here' and 'Latest' display the same overall average despite a sharp drop on the chart
    Steps: Complete 4 duels with differing parry accuracy (44 ms, 36 ms, 86 ms, 173 ms), then open Book -> Goals and inspect 'Your parry timing'. Saw: The line graph drops steeply to a red dot at the bottom for the 173 ms duel, but the caption underneath reads 'First duels here: 85 ms. Latest: 85 ms. Best: 36 ms.' — both fields show the same 4-duel average (85 ms), contradicting the chart. Expected: 'Latest' should show the most recent duel's timing (or a recent window distinct from 'First duels here') so the text matches the plotted line.
  low: Victory screen — Hat won!:? Top-left Pause and settings button stays visible on the victory screen but does nothing when tapped
    Steps: Win a duel (e.g. Bram Stook) to open the 'Hat won!' summary sheet, then tap the top-left '||' ('Pause and settings') button. Saw: The button looks active and receives the tap, but nothing opens or changes. Expected: The button should either open Settings or be hidden/disabled on post-duel summary screens.
  low: Mid-duel Pause & Combat prompts:? Combat prompt text clips behind the Paused card, and laptop prompts still say 'Tap' and 'Swipe'
    Steps: Pause a duel while a combat hint (e.g. 'Press when the ring closes') is shown at the bottom of the arena; also play a duel on a non-touch laptop (1280x800). Saw: The bottom half of 'Press when the ring closes' is sliced off by the top edge of the 'Paused' card. On a non-touch laptop, in-duel and pause hints still say 'Tap to strike back!', 'Violet: swipe to dodge', and 'Swipe to dodge, swipe up to jump.' without mentioning Space or arrow keys. Expected: Active combat prompts should hide or sit clear of the Paused sheet, and laptop players should see keyboard/mouse phrasing in combat and pause hints.
  nit: Hub — Rival card:? Rival attack-pattern dot bars above 'Duel' have no label or explanation
    Steps: Defeat Pip Tansy, pick a first power, and view Bram Stook (or later rivals) on the hub. Saw: Horizontal lines with coloured dots/rings/diamonds sit above the 'Duel' button with no heading or tooltip; as a newcomer they looked like non-interactive sliders until later fights revealed they preview attack rhythms and telegraph types. Expected: A short label or tap-to-explain hint so newcomers understand what the pattern bars represent.
  nit: Hub — How hard? sheet:? Unlocked 'Hard sky' option still says 'Beat them once first.'
    Steps: Defeat Pip Tansy, open Tour, select Pip Tansy, and tap the difficulty button to open 'How hard?'. Saw: 'Hard sky' is unlocked and selectable, but its description still ends with 'Beat them once first.'. Expected: Remove the 'Beat them once first.' requirement text once Hard sky is unlocked for that rival.

# What was done about it

## break-play
- Blank cue icons: fixed. They are drawn every time a sheet opens or redraws.
- Mashing: fixed. A second press before a ring closes drops the guard, restarts the wait and costs 1 poise and some gauge, with a short message. In simulation, a press every 0.22 to 0.25 seconds wins the first duel, about 4 in 10 against the second rival, and almost never after that on Normal. On Gentle it stops working from the third rival, apart from one late rival. A very steady beat of about half a second can still match two or three early rivals, because it lands on their rhythm.
- First duel lost while mashing: fixed. "Keep tapping!" is gone, the prompt changes as soon as a ring comes, and hits in this duel cost half.
- P and Escape did not resume: fixed, both do.
- Timing text did not match the chart: fixed. It compares the first duels with the latest one.
- Dead button on the victory screen: fixed. It opens Settings and returns.
- Prompt cut by the Paused card: fixed, prompts hide while paused.
- Touch words on a laptop: fixed. Words follow the last thing used, finger or mouse and keys, and the art button shows its key.
- Unlabelled attack pattern: fixed. It is titled "How (name) attacks" and opens a guide.
- Hard sky text after unlocking: fixed.
- Also from the notes: the first prompt says where to press, "Save over" is now "Save" with an explanation, and Build names the cheaper powers and shows the old price.
