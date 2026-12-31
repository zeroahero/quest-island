This is round 3 of The Turnip Trick. Last round you reported the findings below, and changes were made. Look again, on a phone (390 x 844) and a laptop (1280 x 800), taking new pictures.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

visual-look: 1 findings. In round 2, inspected on both phone (390x844) and laptop (1280x800): opening Guest gameplay (waiting-for-first-move state, mid-round play, Turnip state, 'Your side won' and 'You were turned' result screens), Pause overlay, Porch (Party, Looks, Book—Seals/Posters/Awards/Notes, Goals), and Settings. Not reached live in round 2: final-party farewell screen, crowded multi-guest nameplate clusters, Hatbox opening, Knack picker, and Warden/Trickster rounds (no staged images were present in pictures-2).
  low: Opening gameplay on phone (390x844):? North-wall camera clamp tucks the player behind the 'Turnips 0 of 6' HUD pill on phone
    Top-center of the phone (390x844) gameplay screen, directly behind the dark 'Turnips 0 of 6' pill beneath the guest portrait strip. Start a fresh round on Bramble Hall on phone when spawning in the north room (or walk up against the top wall). Because the camera clamps at the map's top edge without reserving vertical space for the ~135px top HUD, the player cat's face is covered by the opaque 'Turnips 0 of 6' pill on frame 1—leaving only ear tips and feet visible right as the tooltip says 'Everyone waits for you.' Adding top scroll padding equal to the HUD height would keep the north room and player fully visible.

# What was done about it

## visual-look
- The player behind the "Turnips" pill at the north wall: fixed for every edge of all maps. The camera runs past the edge, with a dark border outside the map.
- Since round 2: the round banner is smaller, takes the first free strip and steps aside when someone walks under it.
