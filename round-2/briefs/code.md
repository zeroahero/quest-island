This is round 2 of Rag and Riddle. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

code: 8 findings. Read all 1,276 lines of game/index.html (both the SIM rules up to /* END SIM */ and the rendering, audio, persistence, UI, and input code); did not inspect tools/look.py or the screenshots in pictures/.
  high: index.html:1056 Rummaging the current shop after resuming on the vote step crashes the game
    At venue 2+ (or venue 1 with an item put by), tap 'See the themes' (setting S.step='vote', S.theme=null), reload the page, tap 'Other shops' on the hub, enter the current venue's shop, and tap 'Done'. Because shops() passes side=(+v!==S.venue||S.step==='done')=false to startDig(), startDig() sets S.step='style' while S.theme is still null. Tapping 'Start styling' crashes in st.sort() (reading S.theme.words), and tapping 'Back to the street' crashes in hubText() (reading S.theme.title), leaving the session stuck until reloaded.
  high: index.html:705 reviveState() lets damaged saves crash or hang the game
    If localStorage contains a damaged save with v:1 and an array closet, reviveState() fails to sanitize several fields: (1) null values for plain-object fields (book, perks, bond, beat, seen, grudge) pass typeof s[k]===typeof f[k] and crash on startup (e.g. Object.keys(s.book) in found() or Object.values(s.bond) in GOALS); (2) s.last is skipped because freshState().last is null, so invalid s.last.items or out-of-range s.last.pap crashes drawHub() every frame; (3) unknown s.rule strings or an incomplete s.final object (e.g. {}) crash startStyle() and brief(); (4) s.level <= -5 makes xpNeed(level) <= 0, causing an infinite loop in addXp(); (5) non-integer p.q (e.g. 1.5) passes 0<=p.q<=2 and yields NaN in priceOf(), corrupting S.coins to NaN.
  high: index.html:705 Reloading mid-Grand Rail final breaks the 'no piece twice' rule
    Finish board 1 (or 2) of the Grand Rail final so duelShow() records the used pieces' runtime IDs (p.u) in S.final.used and saves. Reload the page before finishing the final. reviveState() reassigns every piece in S.closet a fresh p.u = UID++ starting from 1, while S.final.used still holds the old session's IDs. In startStyle(), pool.filter(p=>!fin.used.includes(p.u)) fails to exclude pieces already worn and instead blocks unrelated pieces whose new UIDs happen to match the old numbers.
  medium: index.html:1074 The 'Hidden word' house rule is spoiled on the vote and rummage screens
    When the house rule is 'secret' ('One clue stays hidden until half time'), showVote() (line 1067) and startDig() (line 1074) both call briefHTML() without {hide:2}. Even in Cass's duel (which skips voting), the player sees all three clue words in full during rummaging, can tap the third word for its meaning, and sees it light up when holding matching clothes—only for it to turn into '? ? ?' once styling begins.
  medium: index.html:1195 Clicking 'Done' with 2 pieces silently adds an unchosen 3rd piece to the board
    During styling, the 'Done' button enables at 2 pieces (st.items.length < 2). If the player finishes with 2 pieces (for example under 'One colour' or 'No patterns'), endStyle() runs while(st.items.length < 3) and silently pins a 3rd piece from st.pool onto the board. The unexpected piece appears in the reveal and can break the house rule for -10 points, worsen colour harmony, or trigger a judge's dislike.
  medium: index.html:1208 Reveal total badge disagrees with the podium score after a house-rule penalty
    If a board earns fewer than 10 craft points before the house-rule check (theme + colour + balance + star < 10) and breaks the house rule (-10), reveal() clamps the running total to 0 right after adding sc.rule (tot = clamp(tot + n, 0, 100)) and then adds the judges' marks on top of 0. Meanwhile total(sc, marks) sums negative sc.craft with the judges' marks before clamping, so the reveal badge displays up to 10 points more than the actual score on the podium.
  low: index.html:698 Duel judge 10s and early final-round riddle solves are not counted for goals
    Scoring a 10 from any judge in a venue duel or the Grand Rail final never increments S.n.tens because finishDuel() does not receive or tally the judge marks, so 'Get a 10 from any judge' and 'Get 3/8 perfect tens from judges' do not advance. Similarly, in duelShow() (line 1231), solving all three clue words on round 1 or 2 of the Grand Rail final never increments S.n.solved because finishDuel() only checks st.sc on round 3.
  low: index.html:107 Top-bar Style level button does nothing when tapped and perks cannot be viewed
    The top bar renders Style level as a <button id="lvl" aria-label="Style level"> with pointer styling and keyboard focus, but no click handler is attached to it. Tapping or pressing Enter on it does nothing, and there is no way anywhere in the UI to check which perks have been chosen or their current levels outside the level-up picker.

# What was done about it

## code
- Crash in the current shop after resuming at the vote: fixed. A shop visited before a theme is chosen is always a browsing visit.
- Damaged saves: fixed. Every field is now checked and repaired. 996 damaged saves loaded without an error, and saves from both earlier versions load.
- Final's "no piece twice" after a reload: fixed. Pieces keep their identity between sessions.
- Hidden word shown early: fixed. It is hidden on theme cards, in the pile and in the tray order until half time.
- A third piece added silently: fixed. Nothing is ever added. If time runs out, the board is judged as it is.
- Badge and podium disagree after a penalty: fixed. Both add up the same way.
- Tens and solved riddles in duels and the final: fixed. Every board counts.
- Style level button: fixed, as above.
