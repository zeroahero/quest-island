This is round 2 of Moon crumbs. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

code: 7 findings. Read all 810 lines of game/index.html (both the simulation rules up to /* END SIM */ and the rendering, audio, save/load, UI, and input code); did not read pictures/, tools/, or briefs/.
  high: index.html:312 Duke Ollo is deleted on the second tick of his warning and never charges on the road
    On the road home in Tidewalk, Gale Ridge, Storm Crown, or The Quiet, when the player gets within 60 px of Duke Ollo, he enters 'tell' (line 337), says his line, and on the next tick sets r.y = p.y - 330. On the following tick, stepRoad's culling check `if(d<-260&&o.k!=='marl')` (line 312) sees d = -330 < -260 and splices Ollo out of R.road. The player hears the warning and sees a brief speech bubble, then Ollo disappears completely—he never charges, cannot be outfoxed on the road, and never drops his carried crumb.
  high: index.html:268 Multi-leveling the moon from one crumb always births Zone 0 (Clover) moonlings with no traits
    In finish() (line 260), feeding a high-value crumb (such as a Keeper's giant crumb or a big/traited crumb in later zones) loops `while(m.xp>=need(m.lv))` and calls birth(M) for each level gained. The first birth() call zeroes `m.mix.fill(0); m.ptr=0;` (line 270). On the second and any further levels from that same crumb, `m.mix` is all zeros, so `m.mix.indexOf(Math.max(...m.mix))` (line 268) always picks index 0 (Clover Rise) with `tr=0`. Instead of moonlings matching the crumb's zone and traits, every extra level births a plain Clover moonling.
  medium: index.html:258 Lost moonling event still pays out and counts as a clean run when caught by the fog or quitting
    During the 'A lost moonling' event, if the player picks up the stray moonling (sets R.strayGot = true on line 293) and then gets caught by the fog (line 302) or chooses 'Go home now' -> 'Leave' in the pause menu (line 600), R.carry is cleared to [] but R.strayGot is never cleared. finish() (line 258) still pushes the stray into items, feeding it to the moon for full shards, XP, and moonlings, and increments home, trait, big, and even 'clean' ('Get home N times without a bump') despite never reaching home.
  medium: index.html:291 Tidewalk left-column spires are submerged on dry land for the first 4 seconds
    At the start of a Tidewalk (Zone 6) grove run, startRun sets R.tide = 0 and R.tideT = 4. stepGrove (line 291) immediately increments R.tideOn from t = 0 and marks column 0 spires as s.sunk = 1 whenever R.tideOn > 1.2 && R.tideOn < 4, while world() (line 726) only draws the tide band when R.t > 4. Between 1.2s and 4.0s, left-column spires appear faded on dry ground with no visible water, no beat ring, and tapping them splashes 'Under water' for zero damage.
  medium: index.html:629 Keyboard steering on the road overshoots by ~70 px after releasing Left/Right
    When playing with arrow keys or A/D on the road home, holding Left or Right sets I.tx = R.p.x + a*70 (line 629), which stepRoad stores in p.tx (line 310). The moment the player releases the key, I.tx becomes undefined, so p.tx remains 70 px ahead of the release point and the character keeps sliding ~70 px sideways (nearly a fifth of the 400 px road) before stopping, making tight weaving around snares and hazards overshoot.
  medium: index.html:600 Opening the menu and tapping 'Leave' during the post-keeper victory delay voids the win
    After defeating a Keeper, R.mode is 'won' and endT runs a 2.1s celebration before winKeeper() is called (line 704). During those 2.1s, wipe is still 0, so the menu button or Escape still opens the pause menu (line 610). If the player clicks 'Go home now' -> 'Leave' (line 600), it overwrites R.mode = 'lost' and calls finishRun(), running finish() instead of winKeeper()—losing the keeper victory, giant crumb, zone unlock, and finale.
  low: index.html:600 'Go home now' scrolls the camera rapidly across an empty grove and stripped road
    When quitting mid-run from the grove or a keeper fight via Menu -> 'Go home now' -> 'Leave' (line 600), toHome(o) is called directly without resetting R.home or cam (unlike the fog/keeper wipe on line 704). yard is set to R.home (2210 to 4000) while cam is near 0, so the camera whips downward across the empty grove and cleared road for ~1.5 seconds before reaching the yard.

# What was done about it

## code
- Duke Ollo removed before he charges: fixed. He is no longer cleared away while he warns or charges, and he always has enough road left to finish. In 120 simulated Tidewalk trips per player type he now charges about 170 times and can be outfoxed.
- Extra moon levels always bore plain Clover moonlings: fixed. Every level gained from one crumb keeps the mix and traits of that phase; they are cleared once, afterwards.
- Lost moonling paid out when caught or quitting: fixed. It only counts when the player really gets home.
- Tidewalk spires under water before the water shows: fixed. No column is flooded until the first tide is drawn.
- Key steering slides on after release: fixed. Letting go sets the target to where the player is.
- Leaving during the win pause lost the keeper win: fixed. The result is settled and saved the moment the fight is decided, so closing the page in that pause keeps it too. The menu stays shut during the pause.
- Camera rush after "Go home now": fixed. Leaving uses the same short wipe as every other way home.
