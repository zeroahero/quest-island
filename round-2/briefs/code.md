You reviewed the code of Fishing for Tuesday before (game/index.html). Here are your findings from then, and what was done about each. base/ is the version you read, change.diff is all that changed since. Check each fix in the code, then read the whole diff for anything new that is wrong for a player.

1. (high) Mr. Crumb's letters never activate in Sky 1 (Butter Shoals)
freshMeta() initializes every folk's letter state with on: 0 (req: FOLK.map(()=>({i:0,n:0,on:0}))). req[k].on is only set to 1 in newSky(s, k) (line 297) or for sky k+1 when beating sky k's legend (line 380). Because a new game starts in Sky 0 without calling newSky(s, 0), opening Letters in Butter Shoals shows 'No letters yet' for the entire first sky, and Mr. Crumb's 4 early-game letters never appear or track progress unless the player unlocks Sky 2, sails away, and later manually sails back to Butter Shoals.
**What was done:** Fixed.

2. (medium) Dart catches never pause between dashes because the rest branch is unreachable
In BR.dart, when a dash finishes (f.mo === 'go' and f.bt <= 0), the preceding `else if (f.bt <= 0)` branch executes first, immediately switching f.mo to 'tell' and resetting f.bt to a positive duration. The following `if (f.mo === 'go' && f.bt <= 0)` that was meant to enter the rest state (f.mo = '', 0.45-1.1s / l) is dead code. As a result, Paper Plane, Fork Lightning, Right-Way-Up Bat (whose tip says 'Darts, stops, darts.'), Return to Sender lap 2, and Tuesday lap 3 loop tell->dash back-to-back with no pause.
**What was done:** Fixed: the rest is reached now.

3. (medium) Dolly Mangle's Tablecloth letter asks for two stars (0.5) but requires 0.7
grade(b) (line 286) awards two stars at b >= 0.5, and the Letters panel (line 1000) tells the player '(two stars or more, a good one)' for Dolly Mangle's Flying Tablecloth size letter. However, win() (line 381) only calls count(s, 'size', F.id) when frac >= 0.7. Catching a two-star Flying Tablecloth with frac between 0.5 and 0.699 shows two stars in the album but does not complete her letter.
**What was done:** Fixed: two stars are enough.

4. (medium) Night Clerk's dialogue after beating Sky 7's legend is erased after one frame
When beating The Chandelier (Sky 7, k === 6) for the first time and clicking 'On to the next sky', legCard() pushes `()=>say(7, 'All seven hours...')` onto todo and immediately calls sail(7), which pushes Sky 8's intro card onto todo (line 1021). Because say() does not pause tick(), todo.shift() runs say(7, ...) on one frame and then pops the Sky 8 intro card on the very next frame; card() immediately calls hush() (line 1024), hiding the Night Clerk's message after ~16 ms before the player can read it.
**What was done:** Fixed: it is said after the card is closed.

5. (low) The long line introduces a sky rule from one unopened sky ahead
In longNext(), fish are filtered to opened skies (f.sky <= m.open - 1), but the sky rule pool uses `['','gust','fog','bolt','flow','ice','flip'].slice(0, Math.min(7, 1 + m.open))`. When the long line unlocks at Sky 3 (m.open === 3), catches from the 4th onward can draw 'bolt' (Sky 4's Lightning rule), and similarly each open level leaks the rule of the next locked sky.
**What was done:** Fixed.

6. (low) Opening Chart with the '4' keyboard shortcut leaves all sky thumbnails blank
Clicking the Chart nav button (line 1017) calls open('map') followed by skyThumbs() to draw the 8 sky preview canvases, but pressing '4' in keyDown() (line 923) only calls open('map'). On a laptop, opening Chart with '4' displays 8 empty light-blue squares until the player clicks an action inside the panel.
**What was done:** Fixed.

7. (low) Resizing the window during the ending sequence distorts or clips the ending canvas
finale() (line 1035) sizes #fin once to W*DPR x H*DPR, and size() (line 679) only updates #c when the window resizes. If a player resizes their browser window during the ending slides, finDraw() draws using the updated W and H onto the old canvas pixel buffer, clipping or stretching the ending illustration and text box.
**What was done:** Fixed.

Two other changes to check: a finger that is taken away (pointercancel, pause) must cast nothing and must leave a reel waiting for the next touch, never stuck; and nothing may scroll up or down any more, so everything in the menus must be reachable by their pages at 360 x 640 with large safe areas.

Report only what is still wrong or newly wrong, each with exact steps and what was seen, worst first. For each old finding say in your summary whether it is gone. Say what you did not check.
