This is round 2 of Town of Many Hats. Last round you reported the findings below, and changes were made. Look again, on a phone (390 x 844) and a laptop (1280 x 800), taking new pictures.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

visual-look: 9 findings. Saw on phone (390x844), laptop (1280x800), and sent captures: Market Square and surrounding streets (day, night, and riding), story choice cards, Medic/Baker/Gardener minigames, story outcome card, Marvel banner, Hats drawer, Menu, all 6 Scrapbook tabs, Town map, Wardrobe, Things to ride, Your house (all 3 tabs), and Parcel dash. Did not reach live: town level-up/unlock celebration, opened Scrapbook story reader, Parcel dash results screen, late-game districts (Levels 4/7/10), daily town events, or the Reset confirmation dialog.
  high: Laptop viewport (1280x800) — town and all modals:? Laptop view is trapped in a narrow 450px portrait strip with ~65% blank teal sidebars
    Open the game at 1280x800 (visual-look-1.png). The left and right ~415px thirds of the screen are empty solid dark teal, squeezing the town camera, HUD, and every modal (Menu, Scrapbook, Town map, Wardrobe, Your house) into a phone-width center column. To a laptop player, the game looks like an unadapted phone frame rather than a finished browser game.
  high: Your house (laptop 1280x800):? 'Your house' screen heading is pushed off the top edge of the laptop viewport
    Open Menu -> Your house on laptop (visual-look-2.png). At the top center above the room's wooden frame, the 'Your house' title (which sits cleanly above the room on phone) is completely clipped off the top of the 800px window, leaving the room border jammed flush against the top edge. It immediately looks cropped and unpolished.
  high: Marvel celebration ('The moon pops down') & Parcel dash banner:? Major announcement banners crowd the screen edges and overlap live NPC speech bubbles
    In visual-look-3.png (panel 3, upper third), 'The moon pops down' touches both left and right edges of the phone screen, overlaps the bottom of the yellow 'New marvel: 1 of 12' pill, and its dark subtitle box covers both the moon's face and an NPC speech bubble behind it. Similarly, in visual-look-4.png (phone Parcel dash, upper third), the 'Parcel dash / Drive past the glowing doors' banner sits directly over two white NPC speech bubbles ('I declare this ... open!' and 'Eat something. No, something bigger.'). Moments that should feel special and clear instead look cluttered.
  medium: Town street HUD (phone and laptop):? NPC speech bubbles are frequently clipped and buried underneath the top HUD pills
    Walk around Market Square or open the Hats drawer on phone (visual-look-5.png, top right: 'I declare this convers...' buried under the buttons/sound/menu/clock pills; visual-look-6.png, top left: speech bubble sliced in half under the '11:30' and '43s 0 delivered' pills). Because ambient dialogue isn't clamped below the HUD safe area, the town's funny lines are regularly unreadable.
  medium: Top wish pill (staged-1.png panel 2):? Active wish text truncates mid-word ('Help out 2 times as the R...')
    In visual-look-7.png (panel 2, top-left pill below Town level), the active goal reads 'Help out 2 times as the R... 0 of 2'. Truncating the role name to a single letter prevents the player from telling at a glance which hat the wish requires without opening the Scrapbook.
  medium: Town map (phone 390x844 and laptop 1280x800):? Map markers overlap the 'Market Square' label and crowd the left border
    Open Map from the bottom bar (visual-look-8.png, center-left of the map graphic). The red player ring and the broken-gear trouble icon sit directly over the middle of the 'Market Square' text, obscuring the letters, while the white circular 'Your house' pin kisses the left map edge and the lower third of the screen is blank cream space.
  medium: Nighttime street lighting (staged-2.png panel 4):? Streetlamp glow washes out the player character's face and hat at night
    In visual-look-3.png (panel 4, center-left sidewalk near the Aquarium), the radial light bloom from the streetlamp overexposes the Medic character into an almost solid white blur. At night, the player loses the crisp silhouette of their character and the hat they are wearing.
  low: Story choice cards, Moments tab, and Baker minigame header:? White Baker hat icon has very low contrast against pale cream/peach badges
    Trigger a story choice card (visual-look-9.png, 'Feed the queue / Baker' button on the left; also visible in visual-look-7.png panel 2). The white chef hat sits on a pale cream/peach square with only faint grey lines, making it fade into the background compared to the bold blue Reporter and pink Medic icons.
  low: Opening tutorial card & riding HUD (phone 390x844):? Off-screen arrow peeks behind tutorial card, and 'Honk' icon has low contrast
    On the opening phone screen (visual-look-10.png, right edge of the white tutorial box), a white off-screen pointer triangle peeks awkwardly from behind the tutorial card. While riding outside your house (visual-look-11.png, bottom right), the coral-red 'Honk' button uses a small orange-yellow bowtie icon that blends into the red fill, and the persistent tutorial box crowds the 'Go inside your house' pill above the bottom bar.

# What was done about it

## visual-look
1. Laptop strip: fixed. At 1280x800 the town fills the window and shows its full width. Cards sit at the side away from the player, and panels keep a readable width. Windows wider than the town get a quiet green pattern at the sides.
2. House title: fixed at all sizes. On a laptop the shop sits beside the room.
3. Banners: fixed. Titles keep a margin and may wrap, speech stops while one is up, the "new marvel" note comes afterwards, and the moon rises after its banner.
4. Speech under the top bar: fixed. Bubbles stay below the bar and notices, never overlap each other, and are left out if they would cover the speaker.
5. Wish text cut short: fixed. It wraps to two lines.
6. Map pins: fixed. District names sit on the roads, pins keep off them and off the edges, and the empty space now shows which district opens next.
7. Night light: fixed. The glow is softer and lamps dim near the player.
8. Baker's hat: fixed with a darker outline and deeper badge colours. The Medic's hat got the same.
9. Arrow behind the hint and the Honk icon: fixed. There are no edge arrows until the first story, Honk has a white horn, and the hint gives way to the house button.
