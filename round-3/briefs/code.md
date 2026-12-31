This is round 3 of The Empty Plinth. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left.

# What you reported

- high: game/index.html:9 Canvas touch-action changed to none, blocking vertical feed scrolling on phones. The CSS rule for #c (which covers 100% of the viewport) was changed from touch-action: pan-y to touch-action: none. When the game sits inside a vertically scrollable feed on a touch device, touch-action: none prevents the browser from scrolling the feed whenever the player swipes up or down on the game canvas, breaking the core feed rule.
- medium: game/index.html:553 Charging bosses can no longer bonk the left or right walls. body() (lines 373 and 382) now clamps bosses' x coordinate to [f.r * 1.35, AW - f.r * 1.35] (e.g. 45.9 to 574.1 for The General and The Founder), but foeAtk's charge wall check at line 553 still tests f.x <= f.r * 0.8 + 1 || f.x >= AW - f.r * 0.8 - 1 (28.2 to 591.8). When The General, The Founder, or Lady Drip charges into a side wall, they slide in place against the clamp until a.len expires and never trigger the wall bonk, 26 poise damage, or 70-frame stun.

# What was done about it

- touch-action none on the canvas: left as it is. The feed does not use the browser's own scrolling. It listens to the finger itself (pointer events) and moves the slides in script, and its own slides have touch-action none. A swipe up over the canvas was tried in the real feed with real touches, from every state of the game, and it left every time. With pan-y the browser took a drifting finger away in the middle of a guard.
- Charging bosses no longer hit the side walls: fixed. One helper, side(f), now says how near a fighter comes to a side wall, and the clamp, the charge and the gallop all use it. Bosses and four-legged statues stop further from the wall than before.
