This is round 2 of Rag and Riddle. Last round you reported the findings below, and changes were made. Look again, on a phone (390 x 844) and a laptop (1280 x 800), taking new pictures.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

visual-look: 11 findings. Reviewed Rag and Riddle from staged-1..4.png and live playthroughs on both phone (390x844) and laptop (1280x800). Saw: Mabel's jumble pile, starter bag picker, outfit-pinning board, Pause modal, rival board rating, score breakdown, contest standings/podium, rival friendship popups, Street hub (Pennyfold village hall live; Canal market, Rooftop greenhouse, Glasshouse arcade, and dimmed Old Lantern cinema in staged shots), Vote for a theme, Wardrobe, Looks (Saved looks & Board papers), Book (Find book & Word book), Rivals, Settings, plus staged timed jumble pile, Keep/Toss piece modal, and Trim modal. Did not reach live: timed jumble pile, Keep/Toss modal, Trim modal, Other shops, Rival duels, Style level breakdown modal, or later venues beyond staged-1..4.png.
  high: Score breakdown (phone & laptop):? First score card ('Theme fit') is clipped off under the corkboard with no scroll indicator
    Upper-middle of the score breakdown screen, directly below the mini corkboard once all judge remarks finish animating in. On phone (visual-look-1.png), the 'Theme fit' card is sliced straight through the line 'Nothing answered "love letter"...', while on laptop (visual-look-2.png) it is reduced to a 6 px blank white sliver above 'Colour'. There is no scrollbar or top fade cue, so players can completely miss why they lost points on the largest scoring category (30 pts).
  high: Street hub — venue titles (staged-3 & Pennyfold):? White venue titles and subtitles wash out over bright pale skies, glass roofs, and clouds
    Top center of the Street hub below the top pills. On Rooftop greenhouse and Glasshouse arcade (visual-look-3.png), white text sits directly over pale cyan sky, white greenhouse arches, and cream marble; on Pennyfold village hall (visual-look-4.png), it sits right on top of a white puffy cloud. Relying on a soft drop shadow leaves the venue name and tagline low-contrast and hard to read at a glance.
  high: Outfit-pinning board ('The last ferry'):? Tutorial banner stays parked dead-center over the corkboard even after pinning pieces and solving the riddle
    Dead center of the corkboard on the first pinning screen (visual-look-5.png, visual-look-6.png). Even after three garments are pinned, all three clue pills are solved, and 'Done' turns red, the dark navy pill 'Tap a piece to pin it, or drag it up. Answer all three words.' remains plastered across the middle of the outfit and active selection box, obscuring the player's own arrangement.
  medium: Starter bag picker ('Mabel packs you a bag'):? Floating 'New find' canvas callout renders on top of the bag-selection modal
    Center of the 'Seaside Sunday' card inside the 'Mabel packs you a bag' sheet on phone (visual-look-7.png). Triggering the modal by dragging the fourth free piece leaves the floating 'New find' text on a higher z-layer, drawing directly over the hat and sandals previews and breaking the illusion of a clean modal.
  medium: Laptop viewport (1280x800, all screens):? Two-thirds of the laptop screen is flat dark-navy void with no desktop framing or layout
    Left and right ~410 px flanks of every screen at 1280x800 (visual-look-8.png, visual-look-9.png). The game stays locked to a narrow ~460 px phone strip in the middle of raw #191d3a navy with no backdrop, border, or side-by-side adaptation, making the laptop version look like an unfinished mobile wrapper rather than a game built for laptops too.
  medium: Wardrobe & Book category pill rows:? Horizontal category pills hard-clip mid-letter at the right edge with no scroll affordance
    Filter pill bar below the header in Wardrobe on phone (visual-look-10.png, where 'Shoes 2' is sliced right through the letter 'S') and in Book on laptop (visual-look-11.png, where 'Shoes' is clipped at the right edge). Without a gradient fade or scroll cue, it looks like a broken overflow and hides Bags, Hats, and Extras off-screen.
  medium: Contest standings / podium:? Podium screen feels flat with awkward mid-text score-bar seams and a large empty gap
    Contest standings screen on phone and laptop (visual-look-12.png, visual-look-13.png). Each row's background score-bar fill terminates right behind the contestant's name ('Percy / First', 'Winnie / Second', 'You / Third'), creating an accidental vertical seam through the text. Below 'Save this look', ~180 px of dead dark-navy space sits above 'Back to the street', and the headline ('Third place') has no ribbon graphic or celebratory visual flourish for a key payoff moment.
  medium: Vote for a theme (phone):? Orphaned commas and periods wrap onto new lines by themselves in riddle cards
    Inside the white theme cards on phone (visual-look-14.png): 'Overdue book' starts line 2 with ', and answers in a whisper .' and 'Lost property' pushes a lone '.' onto line 3 by itself. Extra spaces between each clue pill and its trailing punctuation let commas and full stops detach onto their own lines, hurting readability and polish on the game's core riddles.
  low: Street hub — yellow quest claim banners:? Yellow coin icon blends into yellow 'Claim' buttons and reads as a hollow 'O'
    Right side of the yellow 'Claim 20' / 'Claim 40' bars on the Street hub (visual-look-4.png, visual-look-15.png). Because the gold coin fill matches the yellow button fill, only its thin brown stroke shows, reading like an empty circle or the letter O ('Claim 20 O') instead of a coin.
  low: Mabel's jumble pile, rival rating board, and Glasshouse arcade:? Off-center basket on opening screen and minor art/frame overlaps on boards
    At the bottom of Mabel's jumble pile (visual-look-16.png), the basket sits visibly left of center even though no 'Done' button is present yet. On Percy Lark's rating board on phone (visual-look-17.png), the picnic basket's right rim touches/clips the white board border, and on Glasshouse arcade (visual-look-3.png), the right-side heron's beak overlaps the corkboard frame.
  low: Looks (empty state) & Rivals (locked slot):? Unfinished empty states: blank pale void in Looks and flat grey box in Rivals
    In Looks -> Saved looks before saving a board (visual-look-18.png), ~75% of the screen is an empty pale-grey rectangle with no empty corkboard or illustration. At the bottom of Rivals (visual-look-19.png), the 'Someone new' card uses a bare grey rounded square instead of a silhouette or mystery emblem.

# What was done about it

## visual-look
- First score card cut off: fixed. The judges sit side by side, so the whole result fits on most phones. On short ones the list starts at the top with a soft edge below.
- Venue titles on bright skies: fixed. They sit on a dark plate at every size.
- Hint covering the board: fixed. It sits at the top and goes with the first pin.
- "New find" over the bag card: fixed.
- Laptop surroundings: fixed. The game is framed in a drawn back room with a clothes rail and shelves. A two-column layout was not made.
- Category pills cut at the edge: fixed with a soft fade.
- Flat podium: fixed. There are steps, a ribbon banner and larger boards. Confetti and rays are for first place only, sized to the score.
- Punctuation alone on a line: fixed.
- Coin lost on yellow: fixed with a darker coin.
- Basket off centre, basket on the frame, heron's beak: the first basket is centred, automatic placing keeps pieces inside the frame, and the heron stands further out.
- Empty looks and locked rivals: fixed with a drawn empty board and silhouettes.
