This is round 2 of The Turnip Trick. Last round you reported the findings below, and changes were made. Look again, on a phone (390 x 844) and a laptop (1280 x 800), taking new pictures.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

visual-look: 12 findings. Seen on both phone (390x844) and laptop (1280x800): live Guest gameplay (start, mid-round, left-handed HUD, and round-end/level-up victory), Pause overlay, Porch (Party, Looks, Book—Seals/Posters/Awards/Notes, and Goals), Settings and reset confirmation, plus the provided staged screenshots of Warden/Trickster/Turnip play, multi-map Porch, and the final-party victory screen. Not reached live: Hatbox opening animation, Knack picker modal, defeat screen, and live Warden/Trickster/Turnip/later-map rounds (only seen in staged-1/2/3).
  high: Looks tab (phone and laptop):? Cosmetic category bar clips and hides tabs with no scroll affordance
    Middle of the Looks screen in the horizontal pill row (Critter, Hats, Coats, Trails, Turns into, Bubbles, Dances). Open Looks on phone (390x844) or laptop (1280x800). On phone, 'Turns into' finishes right at the right edge (or clips mid-word in staged-2.png when the Hats badge widens the row), completely hiding 'Bubbles' and 'Dances' with no fade, scrollbar, or peek. On laptop, 'Dances' is pushed off the right edge of the narrow column with only a ~2px sliver showing. Players can easily miss two whole cosmetic categories without realizing the bar scrolls horizontally.
  medium: Laptop layout (1280x800 gameplay and Porch):? Laptop viewport is locked into a narrow ~480px portrait pillarbox
    Left and right thirds of the 1280x800 laptop window on every screen (both gameplay and Porch hub). Open the game at 1280x800. Roughly 400px on each side—nearly two-thirds of the display—is empty flat dark-purple space, while menus inside the narrow column still clip horizontally (such as the Looks category pills). On a laptop, the game feels like an unadapted phone frame dropped onto a desktop screen with a cramped view of the party.
  medium: staged-2.png (final party victory screen):? Final victory 'Thank you for playing' message is cut off behind sticky bottom buttons
    Bottom of the right-hand panel in staged-2.png, inside the green 'Thank you for playing' card just above 'Open a hatbox' and 'Back to the porch'. The closing text ('The turnips have all turned back, and the...') is sliced off mid-line with no bottom fade or scroll cue. At the game's emotional climax, the farewell payoff looks broken and clipped.
  medium: Porch / Party tab (phone and staged-2.png):? 'The Turnip Trick' title collides with the string lights and moon
    Upper center-right of the Porch banner on phone (390x844) and in staged-2.png (left panel). Open the Porch (Party tab). The white title overlaps the string-light cord and bulbs, and the word 'Trick' sits directly over the bright yellow moon and its glow halo. This clutters the sky and weakens contrast on the game's main title banner.
  medium: Porch / Party tab on Level 1 (phone and laptop):? Single-map Bramble Hall preview stretches tiny pixel art into a blurry smeared band
    Center map card ('Bramble Hall') above 'Start the party' on Level 1, on both phone and laptop. Leave the opening round to visit the Porch at Level 1. Because only one map is unlocked, the card stretches across the full width and upscales the tiny tile minimap with soft blurring and vertical cropping, unlike the crisp square thumbnails shown when three maps appear together or in Book > Seals. Every new player's first hub screen is dominated by a muddy, low-resolution-looking preview.
  medium: staged-1.png (Frost Pond gameplay):? Character nameplates overlap into an unreadable mash when guests stand close together
    Lower-left of the left-hand panel in staged-1.png, below the guests near the bushes. 'Wren' and 'Mosk' render directly on top of each other as 'WrMosk' with no vertical stagger or collision offset. In a social-deduction game where tracking who was near whom matters, overlapping names slow down instant reading.
  low: Round-start banner (phone):? 'Pick up the buttons.' pill covers the player character's face on phone
    Center of the phone screen (390x844) immediately after tapping 'Start the party'. The dark 'Pick up the buttons.' subtitle under 'You're a guest' lands directly across the player cat's ears and eyes (on laptop it sits cleanly above the character). It obscures the player's avatar right as they orient themselves at round start.
  low: Book > Posters tab (phone and laptop):? Wanted poster silhouettes touch and crowd the 'Wanted' header and 'Level N' labels
    Inside the six parchment cards on Book > Posters (most noticeably Level 6 bunny ears, Level 8 top hat, Level 10 jester hat, and Level 15 hat). Open Book and tap Posters. Tall hats/ears touch the red 'Wanted' heading above, and every silhouette base sits nearly flush against 'Level N' below, making the gallery feel cramped compared to the other Book tabs.
  low: Gameplay top HUD (phone and staged-1.png):? Unbacked 'Turnips X of Y' text and semi-transparent portrait tiles let map clutter bleed through
    Top HUD beneath the guest portraits during gameplay on phone and in staged-1.png (left panel). 'Turnips 2 of 6' / 'Turnips 1 of 5' has no pill backdrop, so it floats directly over scrolling walls, candles, or bright snow, while floor coins and bushes bleed through the dark semi-transparent portrait boxes behind the turnip icons. This adds visual noise and hurts glanceability.
  nit: staged-2.png (Looks critter grid):? Two-line critter name 'Cloud sheep' crowds the bottom card border
    Bottom-right tile ('Cloud sheep') in the middle panel of staged-2.png. Because the name wraps to two lines while neighboring tiles are one line, 'sheep' sits almost flush with the bottom edge of the card, creating a slight alignment mismatch in the grid.
  nit: Porch / Party tab on Level 1 (phone):? Locked role pills at Level 1 look identical to tappable buttons
    Row of four role pills ('Any role / Set for now', 'Guest 100%', 'Warden 0%', 'Trickster 0%') above 'Start the party' on the Level 1 Porch. All four keep bright teal, yellow, and purple accent underlines even when locked and non-interactive, inviting fruitless taps from new players.
  nit: Round-start onboarding tooltip (laptop):? Laptop gameplay tooltip still instructs 'Drag anywhere to move.'
    Bottom-left cream tooltip card at the start of a round on laptop (1280x800). Unlike the Pause and Settings screens (which mention arrow keys and space bar), the live round-start tooltip tells desktop players 'Drag anywhere to move. Pick up the buttons.', making the desktop build feel slightly less tailored.

# What was done about it

## Visual-look
- Category bar: fixed, see above.
- Empty sides on a laptop: fixed with a drawn, dimmed garden on both sides. A wider view was not chosen, because it would show more of the map than phone players see in a game about who can see whom.
- Farewell text cut off: fixed. It comes first on the final results and is fully visible at 375x812. Long results now fade above the buttons.
- Title over lights and moon: fixed. The lights and moon hang below the title, and are left out when there is too little sky.
- Blurry single map picture: fixed. Map pictures are drawn larger with whole-pixel tiles, and a single map gets a square picture beside its name.
- Overlapping names: fixed. A crowded name moves to the next free line and is tied to its owner by a line in their colour. Speech bubbles stack too. Checked with six guests packed together.
- Banner over the player's face: fixed. The opening banner is gone, and later banners move below you if they would cover you.
- Crowded posters: fixed with smaller figures and more space.
- See-through top bar: fixed. Portraits are solid and the turnip count has a backing.
- "Cloud sheep" near the border: fixed. Every name has room for two lines.
- Locked role pills look tappable: fixed. During the first three rounds, one plain line says which role is next.
- Laptop tooltip: fixed, see above.
