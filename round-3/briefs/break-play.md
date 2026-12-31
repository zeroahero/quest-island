This is round 3 of Duel for Rain. Last round you reported the findings below, and changes were made. Play it again, on a phone and on a laptop, starting from a fresh game.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

break-play: 0 findings. Replayed Duel for Rain from a fresh save on an upright phone (390x844) and a laptop (1280x800), defeating Pip Tansy, testing 250 ms mashing against Bram Stook on Normal, completing 3+ duels to populate the parry timing chart, and verifying every menu, pause, keyboard, and victory-screen interaction; all 8 round-1 findings are settled with no regressions found.
  notes: Round-1 settlement status:
    1. Settings — How to duel (blank cue icons): SETTLED. All six coloured telegraph icons now render crisply on both phone and laptop, including inside the new rival attack guide.
    2. Combat — Blind 250 ms mashing: SETTLED. Mashing every 250 ms against Bram Stook on Normal now drops guard, loses decisively (Bram left at 63% HP), and the defeat screen explicitly diagnoses it ('Too many presses. One for each ring, right as it closes.').
    3. Mid-duel Pause — Laptop keyboard (P and Escape): SETTLED. Both P and Escape cleanly pause and resume duels on laptop.
    4. Book — Goals (Your parry timing caption): SETTLED. After 3 duels (131 ms, 39 ms, 110 ms), the caption reads 'First duel here: 131 ms. Latest duel: 110 ms. Best: 39 ms.', accurately matching the plotted chart.
    5. Victory screen — Top-left Pause/Settings button: SETTLED. Tapping it on the victory screen now opens Settings, and closing Settings returns cleanly to the victory screen with all rewards and buttons intact.
    6. Mid-duel Pause & Combat prompts: SETTLED. Combat prompts hide while paused, and laptop screens now adapt to keyboard/mouse wording ('Space or click now!', 'Space or click to strike back!', 'K' key badge on the Art button, and keyboard instructions in Pause and Settings).
    7. Hub — Rival attack-pattern bars: SETTLED. Now titled 'How [name] attacks' with a 'What are these?' link that opens a clear attack guide with all 6 icons and the one-press-per-ring rule.
    8. Hub — How hard? sheet (Hard sky text): SETTLED. Once a rival is defeated, 'Beat them once first.' is removed from the Hard sky description.
    
    Best thing about the game: The crisp, tactile parry-and-counter loop paired with genuinely helpful, frictionless coaching — dropping you straight into a live parry, diagnosing exact reasons for defeats, and giving every rival a charming personality, collectible hat, and clickable attack-pattern preview.
    
    One thing I would still change: On laptop, combat prompts say 'Space or click' for parries/strikes, while Pause and Settings say 'Left arrow to dodge' / 'Up arrow to jump' — clarifying for mouse-first laptop players whether mouse-dragging also dodges/jumps (or that arrow keys are required for those moves) would make desktop controls completely unambiguous.

# What was done about it

## break-play
- Mouse words on laptops: the hints name mouse drags and the arrow keys.
- Since round 2: losses teach up to three small insights about that rival, three early rivals vary their rhythm, and closing Build after the first flaw no longer leads back to the flaw card.
