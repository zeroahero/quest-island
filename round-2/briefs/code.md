This is round 2 of Bellfolk and the Hush. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

code: 4 findings. Read all 946 lines of game/index.html (both the simulation up to END SIM and the rendering, audio, save, UI, and input code). Did not run the game in a browser or inspect any pictures or tools.
  medium: index.html:353 Sip drains partially charged bells that the player cannot ring, contradicting its 'full bell' rule
    When Sly glove, Light Fingers, The Quiet Hand (line 185: 'Drinks a full bell and grows. Leave it nothing to drink and it falls over'), or The Great Hush finishes a sip wind-up, the tip tells the player 'It wants a full bell. Ring them all before it drinks' (line 738), but endMove checks a.en >= 55 instead of 100. If the player rings every ready bell and another bell happens to sit between 55% and 99% charge—which cannot be rung—the foe still drains it to 0, stuns that hero for 1.8s, heals itself, and gains +12% permanent damage instead of going dizzy.
  medium: index.html:452 Damaged save values for spd or stars are not sanitized and can freeze combat or break star totals
    loadSave validates most numeric fields but does not sanitize P.spd or values inside P.stars. If a corrupted localStorage save has spd as 0, negative, null, or a non-numeric string, tick() computes acc += dt * P.spd * ... (line 935), so acc never reaches 1/60 and every battle stays frozen forever (and before stage 2 the Speed button is hidden, leaving no way to toggle it back). Similarly, non-numeric entries in P.stars turn starTotal(P) into NaN or a string, breaking star gifts and star goals.
  low: index.html:335 Healing and shielding chords (Full bloom, Briar wall) do not count as shelter against brace storms
    Against Snow globe, Whiteout, or The Great Hush's brace storm ('Shield or heal just before it lands'), B.brace = 2.4 is only set inside ring() when a hero's own ring heals or shields (line 303), not when the player heals or shields the team via the Full bloom (line 335) or Briar wall (line 338) chord. Even though the team just received a heal or shield right before impact, endMove treats them as unbraced ('No shelter'), deals full storm damage, and does not dizzy the foe.
  low: index.html:122 Drip and Drop's description says 'Strikes twice' but its ring only hits once
    Drip and Drop (twins) is described in Team and the Book as 'Double drip. Strikes twice and charges the team a little.' However, its ring spec is u: {d: 3.6, en: 14}, which queues a single hit in ring() (line 314) rather than two hits.

# What was done about it

## code
- Sip drains bells that cannot be rung: fixed. Only a bell that has been full, and could have been rung, for at least half a second can be drunk. The foe falls over only if a bell was rung while it reached; if it finds nothing by chance it just wastes its turn. The two bosses this made easier were strengthened and simulated again.
- Damaged save values: fixed. Speed, sound, auto, stars, chords, goals and totals are all checked on load. A damaged speed or star value no longer freezes a fight or breaks a total.
- Healing and shielding chords not counted as shelter: fixed. Full bloom and Briar wall now count.
- Drip and Drop strikes once: fixed. The ring now lands two hits with the same total damage.
