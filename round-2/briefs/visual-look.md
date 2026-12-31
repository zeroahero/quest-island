This is round 2 of Wake the Quiet. Last round you reported the findings below, and changes were made. Look again, on a phone (390 x 844) and a laptop (1280 x 800), taking new pictures.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

visual-look: 9 findings. Seen live on phone (390x844) and laptop (1280x800): Puddle Green gameplay, combat, skills, dodge, level-up burst, humming box instrument modal, left-handed HUD, all six menu tabs (Grow, Play/Instruments and Madge's stall, Map, Book, Goals, More) and the reset confirmation; also reviewed staged captures of Saltglass Flats, Murk Cellar, The Long Rest boss fight and victory/gift modals, Welcome Back modal, endless stage, and the ending celebration. Not seen live: Clatter Quay, Frost Belfry, Ember Works, the other six boss arenas, and defeat/respawn screens.
  high: Laptop 1280x800 gameplay and menus:? Laptop viewport is pillarboxed into a narrow phone column with 61% empty dark void and phone-only prompts
    Across the entire 1280x800 laptop screen (left ~392px and right ~392px), both live gameplay and every menu sheet are trapped inside a ~496px-wide vertical strip flanked by solid empty dark navy bars. On top of that, in-game tutorial banners still instruct laptop players to 'Drag anywhere to move' and 'Tap Drum roll / tap Dodge', and the circular touch buttons show no keyboard hints (WASD, Space, J, K, M). Reached immediately on opening the game on a 1280x800 laptop. It makes the laptop version look like an unadapted phone frame rather than a finished desktop presentation.
  medium: staged-1.png (panel 1, dense combat with goal toasts):? Stacked Goal banners intrude into combat while damage numbers pile up and clip off the left edge
    In the upper-middle and left edge of panel 1 in staged-1.png, three light-blue Goal toast banners stack downward right into the active playfield while a dense wall of damage numbers ('656', '3047', '78', '354', '995', '1184') overlaps itself and gets sliced off at the left viewport border. Reached during late-game AoE combat when multiple goals pop simultaneously. In busy fights this clutters the player's view of incoming hazards and makes hit feedback unreadable.
  medium: Menu -> Grow tab (0 points to spend):? Disabled stat upgrade controls show two identical '+1' buttons side by side
    On the right side of every stat card (Strike, Voice, Heart, Feet) in the Grow tab when the player has 0 points to spend, both orange-turned-beige upgrade buttons read '+1' and '+1' instead of '+1' and '+10' (or hiding the bulk label). Reached by opening the Menu -> Grow tab before leveling up or after spending all points. It looks like a duplicated control bug and obscures that the right button is a bulk-spend button.
  medium: Menu -> Play tab (Instruments & Madge's stall):? Unaffordable 'Tune up' and 'Needs X brass' buttons have muddy, low-contrast text
    Inside the top dark instrument card ('Tune up: 60 brass' in visual-look-5.png) and on each unaffordable item in Madge's stall ('Needs 140 brass' and 'Needs 480 brass' in visual-look-6.png), disabled buttons pair dark navy text on muted dark brown or muted grey text on pastel peach. Reached by opening Menu -> Play when you have less brass than the cost. The prices are noticeably harder to read at a glance and look washed out compared to the rest of the crisp UI.
  medium: staged-2.png (panel 5, Murk Cellar arrival):? Island arrival title and subtitle crowd the quest box and overlap NPC labels
    In the upper-center of panel 5 in staged-2.png, the white 'Murk Cellar' title sits jammed directly underneath the dark quest card with almost no vertical breathing room, and the second line of its subtitle ('in and out') overlaps Dom Grub's white name label and candles in the world. Reached upon arriving on a new island via the tram. A big moment of discovery feels cramped and collides with world signage.
  low: Phone gameplay HUD (active streak):? Floating streak counter has no backing pill and collides with enemies and health bars
    In the upper-right below the brass counter, the yellow '3 streak' text and thin timer bar float directly on the world canvas with no dark pill behind them, landing straight on top of an enemy and its health bar right next to the blue toast banner. Reached by waking several creatures in a row. It breaks the otherwise consistent pill-based HUD language and makes both the streak timer and nearby enemies harder to read.
  low: Menu header and bottom navigation bar (all tabs):? 'Close' button text is squeezed edge-to-edge and notification badges crowd text and screen corners
    At the top-right of every menu tab, the word 'Close' nearly touches the left and right edges of its narrow 48x48 pill. At the bottom-left of the nav bar, the red notification badge ('3') overlaps the letter 'w' in 'Grow'. On the live HUD, the menu button's red badge also sits virtually flush against the top-right screen border. Reached whenever the menu is open with unspent points. These tight edges make an otherwise polished UI feel slightly cramped.
  low: Puddle Green opening tutorial banner:? Opaque tutorial banner sits directly over camp landmarks and nearby buskers
    Across the lower third of the playfield in visual-look-10.png, the wide cream tutorial card ('Drag anywhere to move...') covers the top of Madge's stall and the red tram car (and in combat covers the busker beneath his speech bubble). Reached on initial play in Puddle Green. It hides key camp landmarks while the player is getting oriented.
  nit: Menu -> Play tab (instrument grid):? Equipped instrument tile stacks name and 'Playing' status with identical styling
    In the first grid tile of the Play tab ('Twig Sticks / Playing'), the instrument name and the 'Playing' status use the exact same dark text style with tight line spacing, reading as a single phrase ('Twig Sticks Playing') rather than a name plus an active status tag. Reached by opening Menu -> Play.

# What was done about it

## visual-look
- Narrow strip on a laptop: fixed. We chose a wider view of the world: the island fills the window, with menus as a centred sheet. The tram ride and ending fill it too.
- Stacked notices and piled numbers: fixed. At most two notices, one in a boss fight, and goals reached together become one. Nearby hits add up into one number, with about six on screen. Creatures no longer turn fully white when hit.
- Disabled "+1" pair: fixed, as above.
- Low contrast on prices you can't afford: fixed with solid colours.
- Arrival title crowding: fixed, as above.
- Streak with no backing: fixed with a dark pill in its own place.
- Tight Close button and badges: fixed.
- Hint covering the camp: fixed. It now sits in the bottom corner beside the buttons.
- "Playing" reading as part of the name: fixed with a separate tag.
