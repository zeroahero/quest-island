This is round 2 of Hollowlight Camp. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

code: 6 findings. Read all 1,043 lines of game/index.html (both the simulation up to /* END SIM */ and the rendering, audio, save/load, HUD, input, and UI panels). Did not read staged screenshots or tools/look.py.
  high: index.html:325 Dawn gift picker soft-locks in The Long night once rare and legendary gifts are maxed
    In The Long night, once the player has maxed all 5 rare gifts (7 picks total) and both legendary gifts (2 picks total), two common-only dawns raise s.dry to 2. On the third dawn, offer(s) sets r = z < .06 ? 2 : z < .3 || s.dry >= 2 && !o.length ? 1 : 0, which prevents r=0 (common) from ever being rolled while o.length is 0. All 90 loop iterations find no eligible rare/legendary gifts, leaving s.offer = [] while dawn(s) sets s.mode = 'gift'. openGift() then opens a sheet with zero gift buttons, no close button, and no Escape handler, trapping the player permanently (reloading rescues that dawn via revive(), only to soft-lock again on the very next dawn because s.dry remains >= 2). Exhausting all common gifts later in Long night triggers the same empty-sheet soft-lock.
  medium: index.html:457 The Hush deals heart damage even though its book note says it never hurts anyone
    NOTE.catch (line 198) tells the player: 'It empties your lantern and slips away. It never hurts anyone.' However, when the Hush catches the player during a hunt (dp < 30, line 457), it unlocks that exact note while also calling hurt(s, h.x, h.y, 'hush'), taking a heart (and potentially causing the player to faint, drop their bag, and lose 14 fire fuel). On the final night (line 462), touching the Hush when it is not lit (h.fin && dp < 26 && !h.lit) also calls hurt(s, h.x, h.y, 'hush').
  medium: index.html:408 Empty lantern while shining on a guard by day spams 'Lantern empty' and buzzes audio 30 times per second
    During the day outside camp, beam() recharges p.ch at +4/s while hitting a guard drains 8/s (16/s in Frostpines). Once p.ch reaches 0, on the next 60 Hz step p.on is 0 so p.ch rises to 4/60; on the following step p.ch > 0 turns p.on = 1, shining on the guard drains it back to <= 0, and say(s, 'dry') fires. This repeats every 2 frames (30 Hz). Because A.fx throttles at 0.03s (< 0.033s), the player sees a rapid flood of flickering 'Lantern empty' popups and hears a continuous harsh buzz until they walk away from the guard.
  medium: index.html:463 Defeating The Candle Thief while it carries stolen wood destroys the wood instead of returning it
    When The Candle Thief grabs wood from the camp stash (s.st[0] -= n; b.carry = n) and runs, it only drops the wood back into s.st[0] if b.q > 1.2 triggers in boss(). If the player defeats it (b.hp <= 0) before b.q > 1.2 — for instance, finishing off a low-HP Thief with the lantern or a Flare right after it steals — bossDone(s) sets s.boss = null without returning b.carry to s.st[0], so the stolen wood is permanently lost.
  low: index.html:441 Night creatures keep spawning during the true-ending climax while the Hush waits for its light
    After beating stage 3 on Night 6 with all 4 heart lantern pieces and the Great Beacon built, hush() clears night enemies (s.en = s.en.filter(e => e.g)) and enters the peaceful waiting state (h.fin = 4). Because line 441 keeps s.pt = Math.max(s.pt, 8) and foes() spawns whenever s.pt > 4 (line 413), new gloamlings, snuffers, and longshades continue spawning and attacking the fire while the player walks up to the waiting Hush.
  low: index.html:307 Night 6 of The Long night falsely announces 'The last night — The Hush steps into the light'
    In endDay(s), s.plan[5] is 'final', and the Long night override only applies when n > 6 (if (s.long && n > 6)). On Night 6 of The Long night (described in the Cabin as 'No last night'), k remains 'final'. Even though h.fin stays 0 and the night runs as a normal 46-second still night, say(s, 'night', {n, k, evs}) passes k: 'final', causing EVT.night to show the misleading banner 'The last night' / 'The Hush steps into the light'.

# What was done about it

## code
- Dawn gift picker with nothing to pick: fixed. When gifts run out, four endless ones remain (sparks, a full heal, wood, tin and glow), the rare guarantee no longer blocks common gifts, and an empty picker can't open. Checked over 300 dawns with everything taken.
- The Hush hurts although its note says it never does: fixed by making the note true. It takes lantern light and pushes the camper away. It never takes a heart, also on the last night.
- Lantern flickers and buzzes on a guard by day: fixed. An empty lantern stays off until it holds 15% light again.
- Candle Thief beaten while carrying wood: fixed. The wood returns when it is beaten, and also if dawn comes while it runs.
- Creatures while the Hush waits: fixed. None arrive, and the fire stops burning down for that moment.
- False last night in the Long night: fixed. Night 6 is now a big visitor.
