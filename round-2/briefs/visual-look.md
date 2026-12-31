You judged the look of Lost and Legged before and reported what is below. It has been changed since. Look at the new pictures, open the game on a phone (390 x 844) and a laptop (1280 x 800), and say for each: gone, still there, or worse. Where it was left on purpose, say so only if the reason does not hold up.

Then report anything new, with its picture and what it does to the player.

## Your findings, and what was done

1. (high) Bottom HUD bar floats ~185 px above the bottom of the screen, leaving a huge empty teal void
   Bottom quarter of visual-look-1.png (sent staged-3.png during the Roof leak event). The playfield floor ends early and the entire bottom HUD bar (book, brass counter, tool, dash) sits a quarter of the way up the phone screen above a solid blank dark-teal block. It makes the layout look broken and wastes vertical play space on a cramped phone screen.
   **Done:** By design: that picture had the space the app's chat box covers. The new pictures are without it.

2. (high) Top split-flap board overlaps and clips rival bays and the top terminal door sign
   Top edge of visual-look-1.png (staged-3.png), visual-look-2.png (staged-5.png), and visual-look-3.png (Hall 1 opening on 390x844 phone). When the camera pans or in taller halls, the top-left and top-right rival bays slide straight under the fixed split-flap board and mute button, slicing off the lower half of the cases inside them. Even in Hall 1 (visual-look-3.png), the terminal door sign above the doors is buried behind the split-flap board with only a few pixels peeking out at the top edge. Players cannot clearly read what cases rivals hold or what the top door leads to.
   **Done:** Left: the hall is taller than a phone and scrolls under the board as you walk up.

3. (high) Carousel price tags pile on top of neighboring tags, case faces, and center obstacles
   Center carousel in visual-look-4.png (staged-1.png), visual-look-2.png (staged-5.png), and visual-look-5.png (Hall 1 live on 390x844 phone). Horizontal white price tags frequently overlap adjacent cases and each other: in visual-look-5.png the '12' tag covers the end of the tutorial 'free' tag so it reads 'fre 12'; in visual-look-4.png tags cover neighboring cases and the clock pole; in visual-look-2.png '60' sits across the spinning propeller and '230' covers the case below it. Because players must scan prices and case types at a glance while moving, overlapping tags slow down decisions and muddy the focal point of the game.
   **Done:** Fixed: tags hang outward from the ring.

4. (medium) Book tab bar jumps vertically by 250–400 px whenever you switch tabs
   Top of the Book modal in visual-look-6.png (Tags, tab bar at y=40) vs visual-look-7.png (My bay, tab bar dropped to y=442) on 390x844 phone, and visual-look-8.png (My bay, tab bar at y=292 vs y=40 on Work/Tags) on 1280x800 laptop. Because the sheet resizes to fit each tab's content height, the four navigation tabs (Work / Tags / My bay / Me) leap up and down every time you tap a different tab, forcing the player to chase the navigation bar with their thumb or mouse.
   **Done:** Fixed: one height for all tabs.

5. (medium) Laptop Work tab spills a single footnote sentence onto an otherwise blank page 2/2
   Center modal in visual-look-9.png (1280x800 laptop, Book > Work > Next page). Because the laptop viewport is 800 px tall (44 px shorter than the 844 px phone), the single line 'All porters are played by the computer.' overflows onto page 2/2, leaving 95% of the sheet empty cream space. Players clicking the page arrow expecting more jobs or porters hit a jarring near-blank page.
   **Done:** Fixed: the line is gone, porters have their own page.

6. (medium) Laptop layout leaves huge repetitive side wings with edge-clipped plants and a rival bay crossing the lane border
   Left/right wings and center lane borders in visual-look-10.png (staged-7.png) and visual-look-11.png (Hall 1 on 1280x800 laptop). The playable hall occupies only the middle third of the screen while the outer thirds repeat sparse empty benches and potted plants sliced in half by the viewport edges. In visual-look-10.png, the left red rival bay sits directly across the thick purple lane divider line, breaking the spatial boundary between the hall and the decorative wings.
   **Done:** Partly: the border no longer crosses a bay, plants are whole. The wings stay quiet on purpose.

7. (medium) Second row of the split-flap board is vertically squashed/sliced into unreadable halves
   Top-center split-flap display in visual-look-12.png (staged-2.png, night hall). While the top line 'TAKE 2 CASES' is crisp, the entire bottom amber row ('V I 2 M   0  O F  2') is horizontally sliced/squashed to half height, making the active event name and counter hard to read.
   **Done:** The picture caught letters in mid turn. New picture.

8. (low) Sun halo behind the plane has a flat horizontal clipped band at the top
   Upper-center sky behind the plane in visual-look-13.png (staged-8.png). The outermost concentric circle of the setting sun's glow is cut off along a flat horizontal line near its top edge, leaving a darker grey cap that interrupts the clean vector artwork of the game's payoff screen.
   **Done:** Only in the picture, whose colours had been reduced. New picture.

9. (low) Large 'Priority!' callout tag covers the bottom-right upgrade stalls
   Bottom-right of the hall in visual-look-14.png (390x844 phone right after seating the first case). The yellow 'Priority! Pays 2 times as much' tag extends directly over the right-hand upgrades, completely hiding the 40-brass fan upgrade and obscuring the icon of the 30-brass upgrade while its price tag peeks out underneath.
   **Done:** Left: it shows for two seconds.

10. (low) Cases and trait badges stack over each other in a full player bay
   Bottom-center red player bay in visual-look-4.png (staged-1.png). When 6+ cases occupy the rug, cases overlap each other's faces and their tiny trait icons (fragile glass, priority arrows, star) sit on top of neighboring cases, making it hard to read which case has which trait at a glance.
   **Done:** Left: a full rug is meant to look full.

11. (nit) Destructive 'Yes, throw it all away' button uses neutral white styling instead of warning red
   Bottom-left of the Book > Me sheet in visual-look-15.png (390x844 phone after tapping 'Start over from nothing'). The confirmation button changes its label to 'Yes, throw it all away' but keeps the exact same soft white button styling as a harmless action, offering no visual danger cue before wiping the player's save.
   **Done:** Fixed: the button turns red.
