This is round 2 of The Turnip Trick. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

code: 6 findings. Read all 1,135 lines of game/index.html (both the simulation up to /* END SIM */ and the rendering, audio, save, UI, and input code); did not inspect the staged pictures or tools/look.py.
  medium: index.html:454 Midnight Ball can turn the NPC carrying the only horn into the trickster, making the finale unwinnable
    In The Midnight Ball (s.final), if the player is turned into a turnip they drop the only bubble horn (line 426) and an NPC guest can pick it up (line 513). If that NPC warden unmasks the trickster in Act 1 or Act 2, swapFace() selects the next trickster from living(s).filter(o=>o.i&&o!==c), which includes the horn-bearing NPC, and sets n.role='trick' without clearing or dropping n.horn. That character then runs trickThink instead of wardenThink and never fires the horn, while no other horn exists on the map and the trickster cannot be turned into a turnip to drop it, leaving the finale impossible to win.
  medium: index.html:1077 Results headline misstates how the round ended for un-bubbled tricksters and surviving guests
    When a round is neither a win nor a half-win, results() picks the headline solely from the starting role: {guest:'You were turned',warden:'They got away',trick:'You were bubbled'}[R0]. As Trickster, if time runs out (s.over==='time') with fewer than s.quota-1 turnips, the results screen displays 'You were bubbled' right above 'You turned X of the Y you needed' even though nobody bubbled you. As Guest, if you survive (!y.out) while 5 other guests are turned (s.over==='harvest'), the results screen displays 'You were turned' even though you were never turned into a turnip.
  medium: index.html:1082 Level-up look gifts render an empty 'New look' box on the results screen
    At levels 3, 10, 15, 20, and 25, addRound() (line 651) pushes the level's look gift (src 'L3', 'L10', etc.) into out.gifts. In results(), the level-up card already displays that look, and then line 1082 checks r.gifts.length||r.poster (truthy) and renders a second green card titled 'New look' whose inner list filters out all 'L'-prefixed items (r.gifts.filter(q=>!lookOf(q).src.startsWith('L'))). When no other gift or poster is earned in the same round, the player sees an empty green 'New look' box.
  low: index.html:1086 Free hatboxes earned after emptying the hatbox pool leave a dead button and permanent notification dot
    Once all hatbox items are owned (boxPool(v).length===0), leveling up (line 651) and picking up a lost hatbox on the floor (line 640) still increment v.free. On the results screen (line 1086), 'Open a hatbox' is shown whenever v.free is truthy, but tapping it calls openBox() (line 658) which returns null and does nothing. Because nav_() (line 1057) also checks v.free>0 without checking boxPool(v).length, the red notification dot on the Looks tab stays lit permanently even though the Looks page has no hatbox left to open.
  low: index.html:430 'Slow seeds' twist still awards green ticks and 'Caught in the act!' when the player sprouts
    The 'Slow seeds' twist says 'Tricks sprout three seconds late, so ticks are off.' In poof() (line 430), the condition is if(!slow&&!s.chars[0].out||(v&&v.i===0)), where && binds tighter than ||. When slow is true and the player sprouts 3 seconds after being tagged (v.i===0), the || branch bypasses !slow, awarding green ticks to innocent guests who happen to be in view 3 seconds later and marking the trickster red ('Caught in the act!') if they happen to be visible when the delayed sprout fires.
  low: index.html:591 'Play 2 rounds with a twist' goal can be assigned at level 1 before twists unlock at level 3
    In GOALS (line 591), {k:'twists',n:2,t:'Play 2 rounds with a twist'} omits a lv requirement, so fillGoals() (line 656) can deal it at level 1. All twists unlock at level 3 or higher (and the first three rounds also suppress twists in begin() on line 1070), leaving a new player with a goal slot they cannot progress until reaching level 3.

# What was done about it

## Code
- Finale can become unwinnable: fixed. The next trickster is chosen from guests without the horn. If only the horn's carrier is left, the horn drops on the floor first. Checked over 300 forced swaps: the trickster never held it, and a horn was always available.
- Headlines that say the wrong thing: fixed. They now follow how the round ended and whether you were turned. A trickster out of time sees "Time's up", and a guest left standing after a full harvest sees "Too many turnips". Eight endings checked in the browser.
- Empty "New look" box: fixed. The box shows only when it has something in it that the level card doesn't already show.
- Dead hatbox button and dot: fixed. The button and dot appear only when a hatbox can really be opened. Once nothing is left to find, free hatboxes become 60 buttons, including in old saves with spare ones.
- Slow seeds giving ticks when you sprout: fixed. No ticks or "caught in the act" marks come from a late sprout.
- Twist goal at level 1: fixed. It appears from level 3. Goals in old saves that aren't possible yet are swapped.
