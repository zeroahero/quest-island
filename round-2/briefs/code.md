You reviewed the code of Lost and Legged before and reported what is below. It has been changed since. Read the new game/index.html where these were changed, and everything those changes touch. Say for each: fixed, not fixed, or fixed but something else broke, with the line and the path through the code.

Then report anything new that is really wrong for a player: states nobody can leave, progress lost or wrongly given, a swipe that costs something, words that say one thing while the code does another. Leave out style and anything you could not trace to a real effect.

## Your findings, and what was done

1. (high) Travel buddy selection is skipped after the ending, starting Lap 2+ with no case
   In Final Run 3 (finStep, line 517), picking up your green suitcase changes every sitting case on your rug from at='sit' to at='follow' for the parade to the gate. When you finish the ending slides and tap 'Keep my ticket', boarding() (line 1050) builds the travel-buddy list from mineSat(w) (which only matches c.own===0 && c.at==='sit'). Because every case is still in at==='follow', l is empty, so after tearing a ticket stub boarding() skips 'Who comes along?' and immediately calls transfer() with pbud=0, starting the next lap with an empty rug instead of a travel buddy.
   **Done:** Fixed in finStep: everybody sits down as the gate closes.

2. (high) Swipe-up begun on Dash/Shutter, Tool, or a dash/slam canvas spot fires irreversibly and blocks the swipe
   The #go (line 1094) and #tool (line 1095) buttons sit at the bottom-right, call e.preventDefault() on pointerdown, and immediately execute doAct() or tool() on pointerdown rather than on tap release. A swipe-up begun on either button is blocked from leaving the game and burns your dash, shutter (13s cooldown), or tool (16-24s cooldown, plus brass for the Butler Bell). On the canvas (pointerdown, line 1083), tapAt() also fires slam/dash on pointerdown and undo() on pointermove/pointercancel does not revert it when tch.did is set, so a swipe-up begun there also costs the player their shutter or dash.
   **Done:** Fixed: press() for the buttons and `later` in tapAt(). They act on lifting, or after 250 ms at rest; a slide or cancel before that drops them.

3. (medium) Ice blocks roll sticker(s) twice, breaking the 6-tag sticker pity guarantee
   Claiming an ice block (c.ice > 0) off the ring in hands() (line 394) immediately calls sticker(s), advancing or resetting m.dry on a hidden roll that is never shown. When the ice block finishes thawing on your rug in step() (line 569), c.st = sticker(s) is called a second time, overwriting the first roll. If the player was at 6 dry tags (m.dry === 6), claiming an ice block consumes the guaranteed sticker on the discarded roll and resets m.dry to 0, allowing the thawed case to roll 'No sticker'.
   **Done:** Fixed: no roll at the claim, one at the thaw.

4. (medium) Carrying a stolen case into a bay filled by seating cases leaves it stuck floating over the player's head
   If all rug slots are occupied by cases walking to their slots (at==='seat') and/or a travel buddy (bud), freeSlot() returns -1 and worstOf() (which only checks non-buddy sit cases) returns undefined, causing arrive(s, c) to return false. In step() case 'held' (line 572), p.hold = null runs before the fallback else { c.own = c.from; letGo(s, p); }. Because letGo() returns immediately when b.hold is null, the case is never released and stays at==='held', by===p while p.hold===null; if the player leaves the bay before a seating case finishes, the stolen case stays glued above their head while their hands are free to grab a second case.
   **Done:** Fixed: the case stays in the player's arms until a spot is free.

5. (medium) Lifting your own green suitcase in the final runs falls through into the Howler scream effect
   In events2() (line 1115), case 'lift' ends with if(e.own>0)break; instead of an unconditional break;. When lifting your own green suitcase off the ring in Final Run 1 (own === -1) or mid-trot in Final Run 3 (own === 0), e.own > 0 is false and execution falls through into case 'howl', making your own suitcase scream 'AAAAA!' with three yellow shockwave rings and screen shake as if it were a Howler.
   **Done:** Fixed.

6. (low) Job-biased spawns can overwrite the guaranteed Rare every 16 cases
   In spawn() (line 273), when m.rdry >= RAREBY - 1 (15 non-Rare cases in a row), d is promoted to tier 2 to guarantee a Rare at least every 16 cases. However, the immediately following fam: (40% chance) and set (35% chance) job-override lines can overwrite d with a tier 0 or tier 1 case, delaying the guaranteed Rare past 16 cases while those jobs are active.
   **Done:** Fixed: the guarantee is applied last.

7. (low) Greyed-out Shutter button dashes when tapped on cooldown; shows Dash icon in final runs but slams the shutter
   Standing in your bay with empty hands while the shutter is on cooldown, #go shows the greyed-out shutter icon (class='home off'), but tapping it calls doAct() -> act(s) (line 341), which falls through to dash(s) and unexpectedly dashes the player. Conversely, during final runs (w.fin), hud() shows the Dash icon in your bay (!w.fin), but act(s) does not check !s.w.fin, so tapping the Dash button inside your bay slams the shutter instead.
   **Done:** Fixed: the greyed shutter does nothing but a small sound; on the last runs the button dashes, as shown.

8. (low) Sending off a frozen ice block pays 5 brass instead of half its price
   The 'My bay' tab states 'Sending one off pays back half its price,' and ice blocks cost 120-240 brass in Halls 4-6 (ICEP). However, sendOff() (line 405) hardcodes c.ice ? 10 : C[c.d].price, so sending off an unthawed ice block only refunds 5 brass.
   **Done:** Fixed: halfOf(). It is also never more than was paid.

9. (nit) Tapping an already-equipped tool ('In hand') puts it on a 3-second cooldown
   In bookMe() (line 1041), the button for the currently equipped tool ('In hand') uses the same click handler as 'Take', setting S.w.tcd = Math.max(S.w.tcd, 3) and unnecessarily putting a ready tool on a 3-second cooldown.
   **Done:** Fixed.

10. (nit) Starting over from nothing does not clear queued hints or the green-case tease
   Confirming 'Yes, throw it all away' in bookMe() (line 1045) resets S to a fresh game but leaves hintQ, tease, banT, and flipT uncleared, so queued hints or an in-progress green-case cameo from the wiped save continue playing in the brand-new Hall 1.
   **Done:** Fixed.
