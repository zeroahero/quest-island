This is round 2 of Wickling Hollow. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

code: 7 findings. Read all 983 lines of game/index.html (both the simulation rules up to /* END SIM */ and the rendering, audio, save/load, UI, and input shell). Did not inspect the staged pictures, other reviewer briefs, or tools/look.py.
  medium: index.html:815 Completed Book page badge appears on the Board nav button instead of Creatures
    When the player meets all 6 kinds for any egg, ready() adds pageDone(S,k) to d.board instead of d.crew. A red notification dot appears on the Board button, where there are no book pages to claim, and stays stuck there until the player opens Creatures > Book and taps Claim; meanwhile, Creatures shows no badge for the ready page reward.
  medium: index.html:922 Opening a new place can duplicate a game card in the home dock
    After waking a path keeper in endGame(), off[0] is overwritten with the newly unlocked place's game, and then if (off[1].id === off[0].id) off[1] = off[2]. If offers(S) had placed the new game in off[1], off[2] is copied into both off[1] and off[2]; if offers(S) placed the new game in off[2], it is never checked and appears in both off[0] and off[2]. Returning home shows two identical activity cards among the three choices.
  low: index.html:830 Switching the lead creature freely rerolls offers and forces triple-pay gold games
    After 6 games (S.cares > 5), calling setLead() via Creatures > Mine > Play together (or the Play with chip) re-runs offers(S), which rolls the 21% gold chance and increments S.goldGap each time. A player can switch leads a few times between games to guarantee a 'Pays triple' card (3x pips, 2x growth) on every single run.
  low: index.html:304 Growing-biscuits little find can trigger when no creature can grow, yielding nothing
    When the lead creature is already Grown/Glowing/Aurora and no other creatures are still growing (buddies(S) is empty), find() can still roll 'treat' (36% of finds). It resets S.findGap to 0 and the result screen announces '<name> found growing biscuits for everyone', but grow() returns null for every creature so the player receives no reward.
  low: index.html:895 Starting again while arranging the burrow leaves arrange mode stuck on
    If the player enters Burrow > Things > Arrange the burrow (setting arr = true), then opens the Menu and confirms 'Start again', arr is never reset to false. After hatching the first egg and tapping 'Take ... home', the home screen opens in arrange mode with the goal bar and three game cards hidden and the nav bar replaced by 'Done arranging'.
  nit: index.html:927 Result screen combine button can mislabel a Glowing trio after growing a regular creature
    In resCare(), tri checks trios(S).find(t => t.c.length > 2 && up.some(q => q.c.s === t.s && q.b === 3)) without checking t.t === 0. If the player already has 3 Glowing creatures of a kind and raises a regular one of the same kind to Grown, the result screen shows 'Combine three <Name>s' (without 'glowing') and opens the Aurora combine view for the three Glowing creatures.
  nit: index.html:891 Visitor swap meter shows pointer in the yellow zone for valid single-creature swaps
    The swap meter's green band ends at 84% (corresponding to b = 1.7 * a), and the prompt says 'The pointer needs to sit in the green', but judge() (line 330) accepts a single offered creature up to b <= 2.2 * a as 'fair'. Offering one creature worth 1.7x-2.2x of the visitor's creature places the pointer in the yellow zone while the visitor accepts and Swap is enabled.

# What was done about it

## code
- Book page badge on the wrong button: fixed. A finished page now puts its dot on Creatures, not Board.
- Same game twice after opening a place: fixed. The new game moves to the first card and never appears twice (3,000 random cases, none repeated).
- Switching the lead rerolls cards and triple pay: fixed. Each lead keeps the same three cards until a game is really played, also after a reload. Whether a round has a triple-pay card is decided once for the whole round.
- Biscuits found when nobody can grow: fixed. Biscuits are left out then, so the find is always pips or an egg. The menu shows the chances for both cases, and a simulation matched them.
- Start again leaves arranging switched on: fixed. Starting again, and leaving the burrow any other way, ends arranging.
- Combine button names the wrong trio: fixed. A creature that has just grown up only offers its own ordinary trio.
- Swap pointer in yellow for a fair swap: fixed. The pointer and the ruling now use the same limits (20,000 random swaps, no disagreement).
