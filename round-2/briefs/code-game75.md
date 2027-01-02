You reviewed Fourth Floor, Party of Three before. This is the version after your findings. Read game/index.html again, above all the parts named here. Say for each numbered point whether it is really fixed, with what you did to check it, and whether the change brought anything new that is wrong. Then report anything else you find that is really wrong for a player, ranked, worst first. Say what you did not reach.

1. The gift after evening 55 was skipped when all three things were owned. Done: `offer()` fills up with things not yet owned, always three.
2. A swipe past the page while it plays itself ended that. Done: outside the feed only a pointerup that has not slid begins the game; pointercancel does nothing. Inside the feed the feed starts and ends it.
3. Damaged saves with fractions or no moves got through. Done: `good()` asks for whole numbers in g.k and E.b, at least one move, and a way for the ghost to look; the words in a made-up evening are emptied.
4. The ghost could start facing a wall. Done: `build()` turns him round.
5. The keys opened during the wait after a win were pulled away. Done: `openKeys()` does nothing between the last move and the card. Also, a reload in that wait on evening 60 now still shows the ending (`M.fin`).
6. "One more night here" could stretch a wild row. Done: a wild night that reaches dawn only offers "Begin again".
7. Help for grumps still said two parties with the slice of cake. Done in both lines.

New rule, please check it throughout: the piano, the dog and the two old friends (`ERR`) can only be swapped, by hand or by elevator, while `S.steps` is above 0. Each party adds one step and each such swap uses one. Falling down costs nothing. Older saves without `steps` begin at 0. Check that every evening with them can still be done, that no state is without a possible move, and that the words say what the code does. The doorstop now makes up to three moves a night without a party free (`S.freed`).
