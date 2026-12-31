This is round 2 of Wake the Quiet. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

code: 7 findings. Read all 1,115 lines of game/index.html (both the simulation up to END SIM and the rendering, audio, save, UI, and input code); did not inspect the staged screenshots or external review tools.
  high: index.html:359 Leaving the area during the 2.2 s post-boss delay drops the boss reward card and can block the ending
    After defeating any island boss for the first time, bossDown() unlocks the next island, clears s.fight/s.lock, sets s.offer = G.offer, and sets bossW = 2.2 (line 877) before showing the reward picker (line 1103). If the player opens the menu during those 2.2 seconds and clicks Ride the tram or Back to camp, enter() runs and resets s.offer = null (line 359). When bossW reaches 0, the check && s.offer fails, so the reward card never appears for the rest of the session; after Boss 7 (The Long Rest), this also prevents receiving The Rest and triggering the ending finale (line 1055) until the page is reloaded.
  high: index.html:349 Damaged saves with Object.prototype keys in eq or stock crash the game
    In mend(), line 349 checks g.own[o.eq] != null and line 353 checks INST[i] && i !== 'rest' without verifying own properties (unlike o.offer on line 354). If a damaged save has eq set to a prototype property name such as "toString" or "constructor", g.own[o.eq] is a function (!= null), so g.eq becomes "toString" and hud()/derive() throws a TypeError on INST[G.eq].A[0], freezing startup. Likewise, a damaged stock entry like "toString" passes the filter and crashes the Play tab on line 1038 when T.cost[INST[k].rar].toLocaleString() is called on undefined.
  medium: index.html:289 Voice 20 perk (Echo) pops Squeezebox's 4-second shield bubble after 1 second
    With 20+ points in Voice, cast() (line 572) repeats every skill 0.6 s later with k = 0.4. When casting Squeezebox's B skill (Held breath), the initial cast sets s.p.bub = s.d.hp * 0.3 and schedules its pop at 4.0 s, but the 0.6 s Echo call schedules later(s, 0.4, ...) which unconditionally sets s.p.bub = 0; s.p.bubT = 0 at t = 1.0 s. The player loses 3 seconds of their protective bubble simply for unlocking the Echo perk.
  medium: index.html:309 Voice 20 perk (Echo) cuts Glass Organ's Refract split-beam damage by 60%
    With 20+ points in Voice, casting Glass Organ's A skill (Refract) sets s.p.refr = 3 and s.p.refK = 1. At t = 0.6 s, the Echo repeat calls glass.a(s, 0.4): Math.max(2.4, 1.5) leaves the remaining duration unchanged at 2.4 s, while s.p.refK = k overwrites s.p.refK to 0.4. Because glass.auto (line 308) multiplies split-beam damage by p.refK, all split beams deal 60% less damage for the remaining 2.4 seconds than they do without the Echo perk.
  medium: index.html:1113 Offline away earnings are never capped at four hours because T.tipCap is undefined
    On load, away is computed with clamp((Date.now() - G.last) / 1000, 0, T.tipCap), but T.tipCap is never defined in T (lines 79-90). In clamp(v, a, b), v > undefined is false, so away is never clamped. Returning after days or weeks pays unbounded brass (e.g. 42x the 4-hour cap after one week), directly contradicting the Welcome back card's statement that the hat 'fills for up to four hours'.
  low: index.html:1052 Leaving a boss wave on the Encore Stage restarts the stage instead of returning to camp
    On a boss wave (wave 5, 10, 15, ...) of the Encore Stage (s.area === 7), opening Menu -> Map shows 'Leave the fight'. Clicking it runs enter(s, s.area) (line 1052) with s.area === 7, immediately starting a new Encore Stage run at Wave 1 instead of returning to camp on s.G.area (as revive() does on line 416), breaking the rule that a run ends cleanly and the next never starts by itself.
  low: index.html:623 Dying to a boss on the Encore Stage increments the normal boss loss counter and grants permanent bonus damage
    On every 5th wave of the Encore Stage, stageStep() calls startFight(s, 1) and immediately resets s.rank = 0 (line 623). If the player is knocked out during that wave, down() (line 414) checks if (!s.rank) and increments s.G.bl[s.boss.bi]++. Because dmg() (line 376) applies +9% damage per loss (up to +108%) to all boss fights without checking !s.rank, Encore Stage deaths permanently inflate the player's damage against that boss in Encore 1-3 medal fights and future Encore Stage waves.

# What was done about it

## code
- Boss reward lost by leaving during the delay: fixed. The gift and the ending are now both kept in the save until they have been given, and are offered again after riding, dying or reloading. Brass still flying towards the player is paid too. Tested for the first and last boss, including a reload during the ending.
- Damaged saves naming built-in properties: fixed. Every name in a save must be one of the game's own. Tested with four such names in five fields.
- Echo popping the Squeezebox bubble: fixed. The bubble lasts its full 4 seconds and the echo adds a second, smaller burst.
- Echo weakening the Glass Organ: fixed. The echo now makes Refract last longer at full strength.
- The other twelve instruments were checked for the same clash. Hand Bells had one (the echo cut the first swing short): fixed. Great Gong, Music Box, The Rest and the Glass Organ's Mirror could get nothing from an echo: each now gets something. All 28 skills were measured with and without Echo, and none is worse with it.
- Away pay had no limit: fixed. It stops at four hours, as the text says.
- Leaving a boss wave on the Encore Stage restarted it: fixed. It returns to camp.
- Encore Stage knockouts counted as boss losses: fixed. The bonus for lost tries now applies only to ordinary boss fights.
