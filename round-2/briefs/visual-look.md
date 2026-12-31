This is round 2 of Wickling Hollow. Last round you reported the findings below, and changes were made. Look again, on a phone (390 x 844) and a laptop (1280 x 800), taking new pictures.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

visual-look: 10 findings. Reviewed all four staged screenshots and played live on both phone (390x844) and laptop (1280x800), covering the opening hatch reveal, Burrow home, Arrange the burrow mode, Menu, Eggs, Creatures (Mine, Book, Glow), Map, The Great Tree sheet, Care kit/Things/Rooms sheets, The board, four starter minigames (Throw and fetch, Hide and seek, Bath time, Nap time), and the post-game Results screen. Did not reach Snack time or later-biome minigames (such as Steam lift, Mushroom choir, or Wave riding beyond staged-1), the Fair event, Tock visitor dialogue, or live Glowing/Great Tree lighting/Everglow awakening sequences beyond staged-1 through staged-4.
  high: Minigame start screens on laptop (1280x800):? 'Touch to start' prompt collides with the top instruction pill and yellow timer bar on laptop
    Top center of Throw and fetch, Hide and seek, and Nap time when opened on laptop (1280x800). The yellow 'Touch to start' text is positioned too high, tucking directly behind the bottom of the dark instruction banner and getting sliced straight through the middle by the yellow timer bar. This makes the start prompt mangled and hard to read on every minigame before play even begins.
  medium: Hatch reveal & Everglow awakening (phone 390x844 and staged-4):? Sunburst rays chop off in flat edges mid-screen during hatch and legendary reveals
    Upper third of the hatch reveal screen on phone (390x844) and the legendary 'Everglow is awake' reveal (staged-4). The rotating sunburst rays terminate abruptly along a circular arc well below the top of the viewport, leaving a dark purple gap above flat-ended ray polygons, while stray dark curved root strokes float around the pedestal edges without burrow context. Because hatching and waking Everglow are the game's marquee celebration moments, seeing finite ray polygons cut off mid-sky makes them look unfinished instead of radiant.
  medium: Laptop viewport framing (1280x800, all screens):? Over 60% of the laptop screen is flat, unframed solid dark-purple sidebars
    Left and right thirds of the 1280x800 laptop viewport (~390px on each side of the ~495px portrait column) across every screen, including the Burrow, Map, Minigames, and Results. There is no subtle frame, shadow, or ambient background texture, so bright daylight scenes end in harsh vertical cuts against a blank void, making the laptop version feel like an unadapted phone column rather than a finished dual-platform game.
  medium: Arrange the burrow mode (phone & laptop):? Yellow selection rings float vertically above floor items instead of framing them
    Center of the Burrow floor after opening Burrow -> Things -> 'Arrange the burrow'. The bright yellow circular drag indicators sit vertically shifted above the flat Leaf bed and Moss rug—floating in empty air (and forming a halo over the creature's head) rather than surrounding each item's footprint. This makes the drag target ambiguous and the arranging mode look misaligned.
  medium: Bath time minigame (phone & laptop):? Wooden tub vertical stave lines poke outside the bottom edge of the barrel
    Lower center of the Bath time ('Scrub off the mud') screen on both phone and laptop, directly beneath the bottom beige hoop of the wooden tub. Roughly eight vertical brown stave lines extend past the curved lower outline of the tub like jagged bristles, breaking the otherwise clean vector illustration right in the center of the scene.
  low: Map screen — The Great Tree (phone & laptop):? Unlit lanterns on the Great Tree blend into the dark foliage and clump unevenly
    Top center of the Map screen inside the Great Tree canopy. The six unlit lanterns are dark charcoal ovals against dark teal-green leaves with very low contrast, and the leftmost two lanterns nearly touch while the right side has a wide gap. Because lighting the Great Tree is the game's overarching goal, unlit slots should read immediately as waiting lanterns rather than dark berries blending into the leaves.
  low: Results (laptop), Hide and seek (phone & laptop), and Nap time (phone):? HUD stars and progress indicators overlap background window and meadow flowers
    On the laptop Results screen (upper right of the play column), the third unlit star overlaps the bright round burrow window and tints the glass; in Hide and seek (lower center, beneath the three bushes), the three pale translucent progress dots have weak contrast against the green grass and collide with white daisies; and in Nap time on phone, the 'Sleepy' meter crosses over the round window. These overlaps add clutter and make progress harder to read at a glance.
  low: Bottom sheets — The Great Tree, Eggs, Menu, Burrow, Board:? Bottom sheets open without a dimming backdrop, leaving bright background UI sliced at the top edge
    Upper half of the screen whenever a bottom sheet opens—most noticeably on 'The Great Tree' sheet over the Map (where the 'Ember springs' pill is sliced cleanly in half by the sheet's top border) and on 'Eggs' in staged-2 (where a dark completion toast collides directly over the bright quest banner behind the sheet). Without a soft scrim, inactive background elements compete for attention with the active sheet.
  low: Dame Cinder 'Still dozing' screen (staged-3, left panel):? Stray blue-grey artifact pokes out beneath Dame Cinder's body
    Lower center of the left panel in staged-3, directly under the bottom edge of Dame Cinder's brown body just above the word 'dozing' on the cream card. A small blue-grey T-shaped sliver sticks out from underneath the character, looking like a stray layering or clipping glitch on a boss portrait.
  nit: The Great Tree sheet & Map screen (phone 390x844):? Pale Cloud egg icon nearly vanishes against its cream card, and 'Mushroom wood' wraps to two lines on phone Map
    Bottom-left card ('Cloud') of The Great Tree sheet, where the white-and-pale-blue egg has very low contrast against the cream card background; and mid-right of the phone Map, where 'Mushroom wood' wraps onto two lines, making its pill noticeably taller (57px) than every other biome pill (48px). Minor polish issues that slightly break visual consistency.

# What was done about it

## visual-look
- Start prompt collides on laptops: fixed, as above.
- Rays end mid-screen, stray roots: fixed. Rays reach past every edge and fade. The loose roots are gone, replaced by a soft dark hollow edge.
- Flat sides on laptops: fixed. A quiet drawn wood at dusk with dim lanterns now fills both sides, with a soft shadow beside the play column.
- Rings float when arranging: fixed. Each ring lies around the thing's own base, and things no longer jump when picked up.
- Tub staves poke out: fixed. The tub was redrawn and its lines stay inside.
- Dark, uneven tree lanterns: fixed. Unlit lanterns have a warm pale frame and are evenly spaced.
- Stars, dots and meter over the window and flowers: fixed. Burrow games use a wall with a small window out of the way. Stars and progress dots sit on a dark backing.
- No dimming behind sheets: fixed. A soft dimming covers the scene, and touching it closes the sheet. Messages now replace the goal bar for a moment instead of covering part of it.
- Sliver under Dame Cinder: fixed. It was a small mushroom in the scenery. All five path keepers now rest on solid ground, and all five were checked.
- Pale Cloud egg, "Mushroom wood" on two lines: fixed. The egg is a deeper blue with white clouds, and place names stay on one line.
