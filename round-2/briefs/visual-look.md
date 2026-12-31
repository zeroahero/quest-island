Look at Flop Works, a browser game for a phone held upright and for a laptop. Brave rag dolls test your silly inventions.

Look at the pictures you were given, then open the game yourself on a phone (390 x 844) and a laptop (1280 x 800), and take pictures of every screen you can reach.

Judge it as a player and as an art director would: whether it reads at a glance, whether everything that must be read can be read, whether things fit and line up, whether it looks finished and has a look of its own, and whether the moments that matter look as if they matter.

Report each fault with its picture, where on the picture it is, and what it does to the player. Rank them, worst first. End with the two or three changes that would lift the look the most. Say which screens you saw and which you did not.

This is a second look. Below is what you reported last time and what was done about it. First check each of these in the game as it is now, and say for each whether it is right. Then look again, as before, at the whole, above all at what the changes may have broken. Report only what is wrong now.

1. (high) Order-complete banner covers the floating flop score total
   Last time: Upper-center of the room in visual-look-1.png, right after launching Bodkin on the Boing Plate to finish the first order. The green 'Order done: ★ Launch someone with the Boing Plate +12' toast drops directly over the big floating score headline, leaving only the bottom dark-outlined tips of the digits peeking out above 'Fair. / Two feet x1.25'. Right at the payoff moment of a flop, the player cannot read their total score.
   What was done: Fixed: banners wait until the points have been read.

2. (high) Judge score cards cover the judges' faces and clip the Spin/High/Mess labels
   Last time: Top-center maroon judges box in visual-look-2.png (laptop) and visual-look-3.png (phone), visible after any scored flop. When the three judges hold up their numbered score cards, the cards sit directly over the judges' faces and over the brown Spin/High/Mess pills, leaving tiny severed slivers of letters underneath and only hair tufts above. On laptop the shorter judges box makes the cards fill nearly its entire height, hiding the judges' reactions and making it harder to read at a glance which score belongs to which category.
   What was done: Fixed: the cards now take the place of the labels, and the faces stay in sight.

3. (medium) Build overlay leaves underlying header peeking out, Done slices gadget cards, and laptop tray clips at bottom
   Last time: Top and bottom bars in visual-look-4.png (laptop) and visual-look-5.png (phone), and also visible in staged-5.png, whenever Build mode is open. At the top, the beige Build card fails to fully mask the underlying HUD, leaving a stray corner of the coin badge (top-left on phone) and the maroon stitched top edge of the judges box poking out above it. At the bottom, the solid teal 'Done' button overlaps the scrollable tray directly, slicing mid-card through the rightmost visible gadget (e.g., cutting 'Gia...' in staged-5.png, the '70' card on phone, and the '80' card on laptop). On laptop (1280x800), the entire bottom edge of the Build tray and Done button is clipped flush against the bottom of the viewport, making Build mode feel unfinished.
   What was done: Fixed: the top bar is gone while building, the building bar covers its place and shows the buttons you own, the tray ends inside a laptop screen, and Done stands over the tray with a shadow. The next card is still cut by it on purpose, to show that the tray slides sideways.

4. (medium) Laptop judges box is vertically cramped so Spin/High/Mess labels overflow its bottom border
   Last time: Top-center maroon judges box in visual-look-6.png (laptop, 1280x800) and staged-8.png. The maroon panel is compressed so short vertically that the three brown label pills ('Spin', 'High', 'Mess') protrude past the bottom edge and dashed stitch line of the box, while the judges' heads shrink very small. On phone (staged-1.png), the rightmost judge's ('Mess') brown pigtail also pokes past the right border of the maroon box and the sleeping 'zzz' overlaps the top stitched edge, slightly breaking the crisp stitched-craft presentation.
   What was done: Fixed: the box is taller on every screen and the labels end inside it.

5. (medium) Modal sheets on laptop leave sliced slivers of underlying HUD and bottom buttons peeking out
   Last time: Top and bottom edges of the centered modal sheet in visual-look-7.png (Walls) and visual-look-8.png (Rooms) on laptop (1280x800); also seen on Orders, Flop book, Judges, and Crew. Because the modal stops just short of the top and bottom of the center column with no dimmed backdrop, narrow strips of the coin badge and maroon judges box poke out above the rounded top corners, and the bottoms of the 5 nav buttons—or half-sliced 'Boing Plate' / 'Big Hello' labels and button icons from the Build tray in Walls—stick out below the bottom border. On Rooms (visual-look-8.png), the 2x2 grid also leaves a large empty beige void across the lower third of the sheet.
   What was done: Fixed: everything behind a panel is dimmed, and a panel is only as tall as what is in it.

6. (low) Curtain-call score paddles are overlapped by the dolls' hats and hair
   Last time: Above the dolls' heads in visual-look-9.png (copied from staged-7.png). Several dolls' hats, hair, and confetti overlap the lower part of the white score paddles ('10', '10', '10', '9½', '11'), partially covering the bottoms of the numerals and slightly dulling the celebratory finale reveal.
   What was done: Fixed: the cards are held above the hats.

7. (low) Empty dark shadow rectangle sits below the room frame on laptop before buttons unlock
   Last time: Bottom-center directly under the brown room frame in visual-look-6.png (laptop, 1280x800) on first launch before the 5 bottom buttons appear. A plain dark vertical rectangle extends from the bottom of the room to the bottom edge of the screen, breaking the decorative teal quilt background and looking like an empty placeholder.
   What was done: Fixed: the dark strip is gone on a laptop.

8. (nit) Unpurchased Build items lack names and the right-edge metre ruler numbers are tiny
   Last time: Bottom Build tray and right inside edge of the room in visual-look-4.png (laptop) and visual-look-5.png (phone). Owned items show their names ('Boing Plate', 'Big Hello'), whereas buyable items ('40', '70', '80') show only a tiny icon and price with no label, making them hard to identify at a glance. Along the right edge of every room, the metre numbers ('1', '2', '3', '4') on the yellow tape sit very small and tight against the brown frame, making the height scale hard to read even though orders and Professor Loft score by metres.
   What was done: Fixed: things to buy show their name, with the price in a corner, and the numbers on the tape are bigger.

Last time nobody got past the first room by playing. To see the rest at once, put this save in the page's localStorage under the name flop-works-save-1 before the game's own script runs (an init script that sets it only once; set and then reload does not work, because the game saves itself as it closes): all eight rooms are open, everything is owned, and the Grand Demonstration waits in the Grand Hall.

{"v":1,"btn":4000,"own":{"boing":1,"glove":1,"pillow":1,"trap":1,"books":1,"stomp":1,"tramp":1,"bath":1,"soap":1,"custard":1,"wheel":1,"pom":1,"seesaw":1,"jam":1,"bubble":1,"magnet":1,"jelly":1,"cuckoo":1,"tickle":1,"sneeze":1,"fan":1,"balloon":1,"door":1,"fizz":1,"toaster":1,"corn":1,"honey":1,"pipe":1,"teapot":1,"record":1,"knob":1,"belt":1},"done":{"s2":1,"s3":1,"s4":1,"s5":1,"s7":1,"s8":1,"s9":1,"s10":1,"b2":1,"b3":1,"b4":1,"b5":1,"b7":1,"b8":1,"b9":1,"b10":1,"l2":1,"l3":1,"l4":1,"l5":1,"l7":1,"l8":1,"l9":1,"l10":1,"n2":1,"n3":1,"n4":1,"n5":1,"n7":1,"n8":1,"n9":1,"n10":1,"y2":1,"y3":1,"y4":1,"y5":1,"y7":1,"y8":1,"y9":1,"y10":1,"k2":1,"k3":1,"k4":1,"k5":1,"k7":1,"k8":1,"k9":1,"k10":1,"p2":1,"p3":1,"p4":1,"p5":1,"p7":1,"p8":1,"p9":1,"p10":1},"later":{},"tricks":{},"lay":{},"alt":{},"crew":["bodkin","dumpling","noodle","thimble","sprig"],"met":{"bodkin":1,"dumpling":1,"noodle":1,"thimble":1,"sprig":1,"colonel":1,"mop":1,"purl":1},"dolls":{},"hats":{"cap":1,"bow":1,"crown":1},"room":"shop","seen":{"shop":1,"bath":1,"loft":1,"nap":1,"yard":1,"bake":1,"parl":1,"hall":1},"since":0,"sigs":[],"shows":90,"best":{},"act":0,"fin":0,"com":null,"coms":0,"flips":0,"high":0,"pats":0,"since2":0,"evN":0,"papers":{},"paper":{},"open":{"shop":1,"bath":1,"loft":1,"nap":1,"yard":1,"bake":1,"parl":1,"hall":1},"tut":9}
