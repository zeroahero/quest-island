You played Fishing for Tuesday before. Here are your findings from then, and what was done about each. Play the new version on a phone held upright and on a laptop, and check each one by the same steps: is it gone, and did the change break anything near it?

1. (high) Reloading on the catch postcard ('Keep it') loses the entire catch
1. On phone or laptop, cast, hook, and finish reeling in a catch so the Sky Post stamp postcard ('New in your album ... Keep it') is on screen (break-play-1a.png). 2. Reload the page (simulating a mobile browser refreshing a backgrounded tab) before tapping 'Keep it'. Seen: after reload, the catch is completely gone—not in the basket, not in the Stamp Album, and progress resets to before the catch (break-play-1b.png). Expected: once the reel is won and the stamp postcard is shown, the catch should already be saved, matching the Chart Notes ('The game saves by itself. Leaving in the middle of a reel only loses that one catch.').
**What was done:** Fixed: a catch is saved the moment it is won.

2. (medium) Phone tabs clip Album page '8' off-screen and cut off Gear's 'Boat' tab as 'Boa'
1. On a 390x844 upright phone, catch one fish to unlock the bottom bar. 2. Open Album: the numbered sky tabs 1-7 fill the row and tab '8' is completely clipped off the right edge with no scroll indicator (break-play-2a.png). 3. Open Gear: the category row shows 'Winding | Rods | Lines | Baits | Charms | Boa', clipping 'Boat' against the striped border; tapping 'Boa' selects it without scrolling the full label into view (break-play-2b.png). Expected: all tab labels fit cleanly or clearly indicate horizontal scrolling and auto-scroll the selected tab into view (as on laptop 1280x800, where all tabs fit).
**What was done:** Fixed: all tabs fit.

3. (medium) Selected stamp border in Stamp Album cuts through the stamp's title text
1. On a 390x844 phone, open Stamp Album after catching Odd Sock. 2. Tap the Odd Sock stamp to open its detail card. Seen: the blue selection outline around the stamp card cuts horizontally through the top half of the 'Odd Sock' label underneath the stamp (break-play-3.png). Expected: the selection outline should wrap cleanly around both the stamp and its title without overlapping text.
**What was done:** Changed: tapping a stamp now opens a page of its own.

4. (medium) Cast target 'glow' on the water blends into the sunset sky and cream waves
1. Start a new game in Butter Shoals where the banner says 'Hold anywhere. Let go when the marker is on the glow.' 2. Press and hold to sweep the red-and-white casting marker across the water surface. Seen: the pale yellow glow cone on the waves is very low-contrast against the peach sunbeams and cream wave rings (break-play-4.png), making it hard to spot where to release until the marker happens to pass over it. Expected: the glowing sweet spot on the water should stand out clearly against the sunset palette.
**What was done:** Fixed: the target was hidden behind the front wave. It now lies over it.

5. (low) Basket/Sell button silently ignores clicks while the line is cast and lacks a visible 'Sell' cue
1. Catch at least one fish so the top-left basket pill shows e.g. '1/8 7'. 2. Cast your line into the water and click/tap the basket pill while waiting for a bite (break-play-5.png). Seen: the pill looks identical and active (and even takes focus), yet clicking it does nothing and gives no feedback; additionally, the pill never visibly says 'Sell', so a newcomer may not realize tapping it sells their catches. Expected: either allow selling while waiting, or visibly disable/dim the button during a cast (and make it clearer that tapping the basket sells catches).
**What was done:** Changed: selling works while waiting for a bite, and the button is dimmed when it can't be used. The price has a coin beside it.

6. (low) No way to cancel or leave a Derby once started
1. Find 2 kinds in Butter Shoals, open Chart, scroll to Contests, and tap 'Start' on Derby at Butter Shoals (break-play-6.png). Seen: the bottom navigation bar hides and there is no Cancel/Leave button anywhere on screen; the player is locked into completing all 5 casts unless they reload the browser tab. Expected: a small Leave/Forfeit option (with confirmation) so players who entered by mistake are not trapped.
**What was done:** Fixed: a Leave derby button between casts.

7. (nit) Minor wording polish: 'Sell 1 catches' grammar and unexplained 'clean'/'slipped' label on first reel
1. Catch 1 fish and inspect the basket button's accessible label: it reads 'Sell 1 catches for 15' instead of 'Sell 1 catch for 15'. 2. During the very first reel, 'clean' (changing to 'slipped') appears under the right end of the bar without explanation until a later duck tip explains that clean reels pay more. Expected: singular '1 catch' and either a brief cue or hiding the 'clean'/'slipped' label until after the first tutorial catch.
**What was done:** Fixed both: singular, and the word stays away until the second catch is in.

Then start afresh and play the first three minutes. The opening has changed: no words any more, only a hand. Say whether you would have understood what to do. Menus have pages now instead of scrolling: try them all. Put the game away and bring it back in the middle of things. Nothing in the game should need a swipe up or down.

Report only what is still wrong or newly wrong, each with exact steps and what was seen, worst first. For each old finding say in your summary whether it is gone. Say what you did not check.
