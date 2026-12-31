This is round 3 of Wake the Quiet. Last round you reported the findings below, and changes were made. Play it again, on a phone and on a laptop, starting from a fresh game.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

break-play: 1 findings. Replayed Wake the Quiet from a fresh game on an upright phone and on a laptop through all 7 quests of Puddle Green, woke Old Mumble, claimed Long Harp, and rode the tram to Clatter Quay (Level 10, 1,592 brass), verifying every round-1 fix and checking for regressions.
  medium: Puddle Green — Quest 2 completion toast:? Quest completion toast displays literal 'undefined' ('Done! undefined+62 brass')
    Steps: Start a fresh game on laptop, complete Quest 1 ('Wake Mufflets'), then walk into the humming box to complete Quest 2 ('Open the humming box'). What I saw: The golden completion banner at top-center read 'Done! undefined+62 brass' (with no space after 'undefined') right above the Brass Horn unlock modal. (Other quest completions showed normal text like 'Done! A big tip. +178 brass' and 'Done! Hand Bells mastery. +105 brass'.) What I expected: A proper bonus message (or simply 'Done! +62 brass') with no raw 'undefined' text ever shown to the player.

# What was done about it

## break-play
- "Done! undefined+62 brass": fixed, and every message built from an optional text was checked. The same quest also skipped its bonus, which is paid now.
- The brass counter on laptops is docked with the group at the top left.
- Since round 2: after a loss to a boss the player may choose a short rehearsal, creatures can no longer get stuck in the calm camp, and a finished island points onward again.
