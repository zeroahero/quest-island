This is round 2 of Bellfolk and the Hush. Last round you reported the findings below, and changes were made. Look again, on a phone (390 x 844) and a laptop (1280 x 800), taking new pictures.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

visual-look: 10 findings. Reviewed all three provided staged composites (staged-1 to staged-3, covering bosses 1-10, 3-10, and 5-5, battle 1-2, mid-game Team, Map, Awakening, and the ending celebration) and live captures on both phone (390x844) and laptop (1280x800) across Battle 1-1, Battle 1-2, Pause/How to play, Bell reveal, Camp, Team, Listening Well, Book (Bellfolk, Chords, and The Hush), Goals, and Map. Did not see the defeat screen, away-practice return popup, endless stairs/tower, or live battles in worlds 2, 4, and 6.
  high: staged-2.png, staged-1.png (active combat bursts):? Combat damage numbers and chord callouts pile up into unreadable clumps
    On the right half of the battlefield in staged-2.png (left panel stage 1-2: '19', '9', '73', '17' and 'No...', '28', '1', '94', '9' stacked directly over enemies; right panel stage 5-5: '2168', '543', '201', '1298' colliding at the right edge while 'Full bloom x2' overlaps '+420' and the top-left bell) and staged-1.png (left panel stage 1-10: 'Pollen jolt x2', 'Perfect!', '56', '157', '16' overlapping). Seen whenever a chord, multi-hit ring, or perfect interrupt lands on foes. This turns the game's biggest payoff moments into visual clutter and obscures enemy wind-up bars.
  high: staged-1.png (stage 3-10 boss intro):? Two-line boss hint banner overlaps and slices off the boss's name
    Near the top of the right panel in staged-1.png (stage 3-10, Lady Dustwing): the cream hint box ('Her moths take the hits for her. Tap a moth to aim.') wraps to two lines and covers the upper half of the 'Lady Dustwing' title above her health bar. Reached when fighting a boss with a two-line tip banner. It makes the boss introduction look broken and immediately crowds the top HUD.
  high: Listening Well screen on laptop (1280x800):? The Listening Well illustration is cropped off at the bottom on laptop
    Upper center of the Listening Well modal on laptop (1280x800), directly above 'Drop a wish and someone answers...'. Open the Well tab from Camp on laptop. Unlike on phone where the full stone well and shadow are visible, the laptop layout slices off the entire stone base mid-rim, leaving the centerpiece artwork abruptly cut in half.
  medium: staged-1.png, staged-2.png (boss and edge-enemy framing):? Bosses and right-side enemies are clipped by the right viewport edge
    Along the right border of the battlefield in staged-1.png (right panel stage 3-10: Lady Dustwing's right wing is cut off) and staged-2.png (right panel stage 5-5: Light Fingers' right side is clipped off-screen and damage numbers press against the edge). Seen in boss fights and wide enemy waves. Clipping diminishes the bosses' silhouette and makes the arena feel cramped.
  medium: Goals screen on phone and laptop:? Goal reward subtitles omit the note amount and run straight into progress text
    Inside each 'Next up' card on the Goals screen (second line under the goal title, e.g. '[note icon] [star icon] 1 so far 1 of 2' and '[note icon] so far 5 of 15'). Open the Goals tab from Camp on either phone or laptop. The note reward has no number beside its icon and the wish count runs directly into 'so far' without a divider, reading like '1 so far 1 of 2' and making goal rewards confusing at a glance.
  medium: All screens on laptop (1280x800):? Laptop layout leaves over 60% of the viewport as blank dark pillars
    The left ~400 px and right ~400 px of the 1280x800 laptop screen across battle, camp, and all modals. Open the game on a laptop viewport. The centered ~480 px phone column sits in flat dark empty space with no framing, subtle scene backdrop, or desktop side panel (such as an element/chord/key reference), making the desktop presentation feel unfinished.
  medium: Battle 1-2 (phone) and Camp (laptop):? Health bars and Camp level labels collide with tall hero headpieces
    In battle (visual-look-7.png, left side), Fizz Tanner's health bar cuts across his spring antenna and Toastwick's health bar sits directly over his toast slice. On laptop Camp (visual-look-6.png, upper-left field), Fizz Tanner's spring antenna pokes straight through Puddle's 'Lv 1' tag above him. Seen as soon as Fizz Tanner joins after stage 1-1. Overlapping UI bars and level tags muddy the otherwise charming character silhouettes.
  low: Battle screen on laptop (1280x800):? Keyboard shortcut numbers (1-4) on battle cards have very low contrast
    Top-left corner of each bell card in the bottom battle tray on laptop (1280x800), especially '1', '2', and '3' on the light pastel ready-to-ring cards. Open any battle on laptop. The faint pale digits nearly disappear against the bright card backgrounds right when the bell is ready and keyboard players most need the shortcut cue.
  low: Book screen on phone and laptop:? Undiscovered bellfolk silhouettes in the Book have very low contrast and crowd card edges
    Throughout the 'Bellfolk, 4 of 31' grid in the Book modal (especially dark charcoal silhouettes on dark slate tiles, and tall silhouettes in rows 4-5 touching the top card borders). Open the Book tab from Camp. Low contrast makes locked bellfolk shapes hard to distinguish, weakening the curiosity of the collection.
  low: Battle 1-1 (phone) and staged-3.png (Awakening & Ending):? Minor art polish blemishes: overlapping cloud alphas, crowded ending row, and orphan title word
    In Thimble Meadow (visual-look-9.png, upper sky), clouds show visible overlapping translucent circle intersections. In staged-3.png (right panel, 'Morning, everyone'), the rightmost bells in row 3 (gong and red-capped bell) overlap each other near the right margin, and in the middle panel ('Clover Clank, Spring Herd'), 'Herd' wraps onto a second line by itself. These small rough edges stand out against an otherwise cohesive picture-book aesthetic.

# What was done about it

## visual-look
- Numbers and chord names pile up: fixed. Each fighter has one running number that adds hits together, stays inside the edges and avoids other numbers. One message leads, with at most one small line under it.
- Two-line hint over the boss name: fixed. The boss bar moves below the hint. The staged picture was from before this change; checked again.
- Well cropped on laptops: fixed. The drawing is scaled to fit its box.
- Bosses cut off at the right: fixed. Every foe is placed by its real width, and bosses are slightly smaller.
- Goal rewards: fixed. The note amount is shown, wishes are named, and progress has its own line.
- Empty laptop sides: fixed. Quiet hanging bells and hills tinted by area, with the element circle and the keys on wide screens.
- Health bars and level labels over tall heads: fixed. Hero bars now sit under the feet.
- Faint key numbers: fixed. They are light on a dark badge.
- Faint silhouettes in the Book: fixed. They are lighter, and tall ones are drawn smaller to clear the border.
- Clouds, crowded ending row, orphan word: fixed. Each cloud is one outline, the ending uses rows of seven, and titles are balanced across lines.
