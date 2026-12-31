You reviewed The Odd Sock Cup, and this is what you found. Each finding was answered as written below it. Check in the new version whether each one is really solved, and whether the change broke or worsened anything near it.

1. (medium) Late leap consumes hit specials with no special effect
   Play as any creature with an on:'hit' special (Parcel, Tuppence, Flannel, Crumb, Cherry, Hum, Fidget, Major Clank, or The Duchess), activate the special button so S.arm is set, and tap slightly late to leap at a set (still within the allowed o.e < 0.15 leap window). When the rising creature meets the sock below LINE + 22 (172 px), line 376 calls useArm(M, a) (clearing S.arm and firing the special audio/burst) before checking const low = b.y < LINE + 22 and calling touch(M, a, 'roll', ...). Because the 'roll' branch in touch() (line 289) ignores the special parameter, the sock simply lobs softly over the line (b.pw = 0.1) and the player's entire special meter is wasted.
   What was done: A low, late touch no longer uses up the special: it stays armed until a real spike.

2. (low) 'First point' patch does not unlock when winning a point in a lost match without a spike or ace
   In a match you end up losing, score one or more points via a rival fault, a block, a roll, or a partner's hit (without scoring on your own spike or serve). At match end, checkSewn evaluates d.st.kill + d.st.ace + d.st.win > 0, which is still 0 because kill only counts human spikes, ace only counts human serves, and win only counts match wins. The player won points but is not awarded the 'First point' ('Win a point') patch.
   What was done: 'First point' now also counts any point your side won in a match, won or lost.

3. (low) Year 2 extra garden trick is hidden on the pre-match card when replaying matches from Path
   In Year 2 or Year 3, open Path and pick any unlocked match other than your current D.at match. pPath sets pick = {i} (without year: 1), so build() runs with y = D.year (> 1) and enables the extra Year 2 weather trick (env: EXTRA[f.g]). However, card() gates the 'Also: ...' line on y > 1 && !pick, so the pre-match card omits the extra trick even though it is active once the match starts.
   What was done: The card shows the extra garden trick whenever it is on, also for a match picked on the path.


Since you read it, input changed too: a stroke up or down belongs to the feed this game lives in, and what its first touch did is taken back (`film`, `rewind`, `takeBack`); aiming is sideways, and a held tap goes high (`aimOf`, `high`); long panels are split into pages (`bind`, `leaf`, `turn`). Read those parts as well.

Report only what is not solved or is newly wrong, worst first, with the exact steps and what a player sees. Say what you checked and what you did not.
