This is round 3 of The Turnip Trick. Last round you reported the findings below, and changes were made. Play it again, on a phone and on a laptop, starting from a fresh game.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

break-play: 0 findings. Replayed The Turnip Trick from a fresh save on phone (390x844) through Rounds 1-3 (Guest, Trickster, Warden), reaching Level 2 and opening a free hatbox, then tested laptop (1280x800) across the Looks tab, Settings/Escape, and a fresh laptop launch with keyboard controls. All seven Round 1 findings are settled and no serious regressions were found.
  notes: Round 1 findings check:
    1. Looks category pill strip clipped/snapping back (medium): SETTLED. All 7 categories now sit in two neat rows on both phone and laptop with nothing to scroll or clip, and the red New dot appears directly on the category pill (e.g., Hats) that contains a new item.
    2. Trickster timeout says 'You were bubbled' (medium): SETTLED. Letting the 75s Trickster timer run out with 0 tricks now says 'Time's up / You turned 0 of the 3 you needed.'
    3. Warden timeout says 'Your side won' without counting toward Goals/Awards/Seals (medium): SETTLED. Letting the Warden timer expire now says 'The party made it — The bell rang with guests still standing. A win and a seal need a catch, and Mosk was the trickster.' (+10 buttons).
    4. First launch ticking immediately and AFK wins Round 1 (medium): SETTLED. Fresh launch now freezes the clock at 80s and holds everyone still ('Everyone waits for you') with an animated drag cue until your first input (including across leave/return); moving once and then standing still now gets you turned into a turnip, and the new 'Skip to the end' button lets turned players jump straight to the outcome.
    5. Laptop onboarding tips touch-only (low): SETTLED. Fresh laptop launch now reads 'Move with the arrow keys, or click and drag. Everyone waits for you.'
    6. Bot calls Warden 'the new guest' (low): SETTLED. Verified across Round 3 Warden play — bots no longer call the horn-carrying Warden 'the new guest' or accuse them.
    7. Escape does not close Settings on laptop (nit): SETTLED. Escape now closes the Settings modal on laptop (minor quirk: pressing Escape to close Settings while on the Looks tab returns you to the Party tab instead of staying on Looks).
    
    Best thing about the game now: The effortless, charming social-deduction loop paired with the freeze-until-first-move onboarding and crisp visual tells (green ticks, purple dust, red '!' badges, 'Skip to the end' when turned, and the new illustrated garden framing on laptop).
    
    One thing I would still change: Preserve the active lobby tab (Looks/Book/Goals) when dismissing Settings with Escape instead of jumping back to Party, and support WASD alongside the arrow keys on laptop.

# What was done about it

## break-play
- Escape and Done in Settings return to the tab the player was on. The hints name WASD beside the arrow keys.
- Since round 2: the camera runs a little past every edge of a map, so nobody stands behind the bars, and the round banner is smaller and steps aside when someone walks under it.
