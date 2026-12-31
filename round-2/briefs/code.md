This is round 2 of Duel for Rain. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

code: 7 findings. Read the entire game/index.html (all 861 lines, both the SIM rules and the rendering, audio, save, and input layers); did not inspect the staged screenshots in pictures/ or tools/look.py.
  high: index.html:755 Opening Settings from the Result or Gift screen skips onward(), the ending, and Long Storm gifts
    On the Result screen (screen === 'result') or a pick screen (firstPick, flawIntro, or Long Storm gifts), the top-left Settings button (#pause) remains visible and clickable. Clicking it calls openSheet('settings'), changing screen to 'settings'. Closing Settings triggers ACT.hub(), which only calls onward() when screen === 'result' && res. Because screen is now 'settings', it jumps straight to hub(), permanently skipping the ending after beating Judge Zenith for the first time, skipping the free Long Storm gift after a round win, skipping firstPick() and leaving tut = 1 / foe = 0 after beating Pip Tansy, and skipping boss area/rank-up/build reveal screens.
  high: index.html:715 Reloading on the Long Storm Result screen permanently loses that round's free gift
    When the player wins a Long Storm round, result() advances v.run.n, rolls v.run.next, sets v.run.pick = null, and saves immediately, deferring gift generation until gifts() runs when the player taps 'Choose a gift'. If the player reloads or closes the browser while on the Result screen and later resumes the Long Storm from Tour, enterStorm() (line 748) checks if(v.run.n>0 && v.run.pick) gifts(); else hub(). Because v.run.pick is null, the player is sent directly to the next round's hub and loses their earned gift.
  medium: index.html:647 Clicking Mute during a duel hijacks Space and Enter for keyboard players
    During a duel on a laptop, if the player clicks the top-right Sound button (#mute) with the mouse, #mute keeps keyboard focus (and clicking the canvas does not blur it because canvas pointerdown calls e.preventDefault()). Subsequent Space or Enter presses hit the keydown early return for e.target.closest('button') without e.preventDefault(), so instead of striking or parrying, every Space or Enter press toggles mute on and off while the rival hits the player.
  medium: index.html:265 Mirror rain bouncing an attack that topples the rival immediately cancels the topple
    With Mirror rain active (p.mirror > 0) and the rival's balance near 100, a bounced attack calls bal(s, 14), which triggers topple(s) (setting f.st = 'down' for 2.4 seconds and showing 'Toppled!'). Immediately afterward, line 265 checks if(s.mode==='fight' && f.st!=='talk') next(s) without checking f.st !== 'down', overwriting f.st to 'wind' or 'rec' (0.75s) and robbing the player of the toppled window and its 1.6x damage bonus.
  low: index.html:343 Long Storm win screen shows unscaled renown breakdown that contradicts the total
    After winning any Long Storm round, settle() scales R.pay.total by 0.7 (line 343) without scaling R.pay.win, R.pay.clean, or R.pay.flaw. On the Result screen (line 730), the breakdown line prints the unscaled parts (e.g., 'Win 45, no hits 30' = 75) directly below the scaled '+53' counter (or 'Win 45' below '+32').
  low: index.html:715 Ranking up from a Long Storm goal hides the skill point reward row
    When winning round 5 or 12 of the Long Storm completes a Long Storm goal in result(), claim(v, R) runs a second time and updates R.to and R.rank1, but does not refresh R.pts1 or R.budget1. If that goal's renown causes a rank-up, the skill point is saved, but the Result screen omits the '+1 skill point' row.
  low: index.html:545 Damaged save with a malformed rec entry crashes the Book screen
    load() strips unknown rival keys from n.rec but does not validate each record's fields (w, l, t). If localStorage holds a damaged save with v: 1 and a non-numeric rec[i].t (such as a string), opening Book -> Rivals throws an uncaught TypeError on r.t.toFixed(1) at line 696 and prevents the Book from rendering.

# What was done about it

## code
- Settings over a result or pick skipped what was owed: fixed. Closing Settings returns to the same card. The ending, first pick, flaw pick and rank, area and build screens are also kept in the save until seen, so a reload shows them.
- Reload lost a Long Storm gift: fixed. The three gifts are chosen and saved with the win, and the same three wait on return.
- Mute took over Space and Enter: fixed. The corner buttons let go of the keyboard after a mouse click, and so does any button when the arena is clicked.
- Mirror rain cancelled a topple: fixed.
- Long Storm renown parts did not match the total: fixed. The parts are scaled and add up.
- Hidden skill point row after a Long Storm goal: fixed.
- Damaged record crashed the Book: fixed. Records, marks, losses, storm data and other numbers are checked on load.
