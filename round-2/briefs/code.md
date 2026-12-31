This is round 2 of Shoal keeper. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

code: 6 findings. Read all 896 lines of game/index.html, covering both the simulation rules up to /* END SIM */ and the drawing, audio, UI, input, and save/mend code. Did not inspect pictures/, tools/look.py, or other reviewer briefs.
  high: index.html:190 Rank ups and gilded status have zero mechanical effect on all 9 bubble-dropping fish
    In stats() (line 190), species rank (1 + 0.25*(o.r-1)) and gilded bonus (o.g ? 1.2 : 1) are only applied inside `if (q.pas)`. None of the 9 bubble-dropping species (pip, dab, tid, cho, gar, puf, spa, lan, tdc) have a passive (`q.pas` is null), and neither useTok() (line 240) nor the bubble-drop charge in step() (line 421) reads `o.r` or `o.g`. However, hatch() still ranks and gilds them, and info() (line 818) still lets the player spend 4 pearls per rank on 'Rank up' for them, giving no gameplay benefit beyond the rank-3 request counter.
  medium: index.html:377 Starting a new tide wipes all 5 boss entries from the Book
    tideUI() (line 872) promises 'You keep every fish, charm, keepsake and page of the book' (and Menu line 816 says you keep your book). However, newTide() (line 377) resets `beat` to `{}` so bosses gate waters again, and book() (lines 810 and 813) reads `m.beat` directly for both the total found count and the Creatures tab. Immediately upon starting Tide 2+, the player's Book loses 5 from its found total and all 5 calmed bosses revert to silhouettes saying 'Not calmed yet.'
  medium: index.html:215 Diving to another water carries your bag and instantly banks it into the destination water's light meter
    travel() calls enter() (line 215), which does not clear `s.bag` or `s.bagU`. For any water after Lantern Shallows (`a > 0`), build() (line 211) spawns the diver at `w.bell.y - 70`, which is already inside the bell's banking radius (`T.bell = 80`, line 430). On the first tick after diving, the carried bag is immediately banked and its `s.bagU` is added to the destination water's `m.lit[w.a]`. Because Lantern Shallows blooms have value 1 while Midnight Drop and The Long Quiet have values 12.5 and 17, a bag filled in Lantern Shallows holds 12.5x-17x more `bagU`, letting a player light up late waters on arrival without gathering there.
  low: index.html:377 Starting a new tide resets the gilded-fish pity counter, breaking the 8-try guarantee across tides
    The Shoal panel (line 805) states that on Tide 2+, gilded hatches are '12%, and certain by the eighth try', tracked by `m.pityG` in hatch() (line 357). newTide() (line 377) copies `pityR`, `pityE`, `kp`, and `pb`, but omits `pityG`. If a player on Tide 2+ hatches up to 7 non-gilded fish and then starts the next tide, `pityG` resets to 0 and they can go up to 15 hatches without a gilded fish.
  low: index.html:869 Hatching a new fish with a full team and extra eggs left removes the option to stop hatching
    In eggFrame() (line 869), when `a.r.isNew && !inT` (a newly hatched species when all shoal slots are full) and `m.eggs > 0`, the reveal card only shows 'Next egg (N)' and 'Swap into my shoal', omitting the 'Later' button. Clicking 'Swap into my shoal' also immediately calls hatchUI() when `m.eggs > 0`, and Escape does not close `#over` (line 676). The player cannot leave the hatch overlay to inspect or manage their shoal until they either hatch a duplicate or run out of eggs.
  nit: index.html:263 Looping enemies displays unboosted base damage instead of actual bite-scaled damage
    In close() (line 263), looping an enemy subtracts `D * s.S.bite` from `f.hp`, but pushes `['hit', f.x, f.y, D]` for the floating damage number. When Nipper is in the shoal (`s.S.bite >= 1.6`), the number shown on screen underreports the actual damage dealt.

# What was done about it

## code
- Rank and gilding did nothing for bubble-dropping fish: fixed. Rank (+25% each) and gilding (+20%) now scale each of the nine bubbles: wider or stronger gathering, more glow, longer speed, frenzy and shield, a bigger next loop, more zaps, more combo steps. Stronger bubbles are drawn larger with a ring. The fish card states its strength now and at the next rank. Two passives that rank barely moved (Lodestar, Old Whiskertide) were corrected too.
- A new tide wiped bosses from the Book: fixed. A lasting record is kept apart from the one that gates the waters. Older saves get it filled in, including saves already past the first tide.
- A carried bag lit the next water: fixed. Diving first banks the bag in the water where it was filled.
- The gilded guarantee reset on a new tide: fixed. The count carries over.
- No way to stop hatching with a full team: fixed. "Back to the water" is always offered while eggs remain, and swapping a fish in no longer opens the next egg by itself.
- Loop damage number too low: fixed. It shows the damage actually dealt.
