This is round 3 of Town of Many Hats. Last round you reported the findings below, and changes were made. Read the change (change.diff) and the code around it in game/index.html.

For each finding, say whether it is really settled. Then look for anything the changes broke or made worse, and for anything serious that was missed before. Report only what still matters to a player, worst first, with the exact steps. An empty list is a good answer when nothing serious is left. End with what you think is now the best thing about the game, and the one thing you would still change.

# What you reported

code: 0 findings. Read the full change.diff and surrounding code in round-2/game/index.html, and ran a read-only Node check on the updated SIM rules and full script syntax.
  notes: Prior findings: (1) Shortcuts bypassing Parcel Dash and Parade guards — settled; buttons and keys now share `may()`/`use()`, `act()` checks `may('story')`, and `update()` guards `runDash(dt)` with `!card&&!game`. (2) Swallowed level-up cards and marvels — settled; `closeSheet()` no longer calls `pump()` synchronously, `news()` surfaces queued level-ups before advancing or ending stories, and `S.lvS` preserves uncelebrated levels across reloads. (3) 'Add something to your house' wish — settled; `decorated()` triggers on placing owned items/trophies and on house purchases (`buy(..., 1)`), ignores wardrobe/garage purchases, and refreshes `homeUI()` after wish rewards. (4) Uncompletable late-game wishes — settled; `freshLeft()`, `canDecorate()`, and `wishOK()` gate dealing and auto-swap impossible wishes in `fillWishes()`. (5) Scrapbook cut off at 24 and Parade eviction — settled; `BOOK.stories` adds a 'Show older stories' button with scroll preservation, and `trimPages()` protects `p.f` Parade pages in both `finish()` and `finishEvent()`. (6) Parcel Dash unlocked at Level 1 in Menu — settled; `T.dashLv` (2) is enforced consistently in Menu, Map, town notice board, `startDash()`, wishes, and `unlocksAt(2)`. (7) Missing 'friend' icon for Big Head Day — settled; `IC.bighead` was added and wired up.
    
    Best thing about the game: the tight, readable architecture and player-first polish—the entire town simulation, 10 distinct activities, and 154 chain-reaction moments live cleanly in one self-contained file with genuine fairness guarantees, mid-story reload recovery, and thoughtful touches like pausing on tab blur and letting you back out of an activity before your first input.
    
    One thing I would still change: in `eventStage(th, first)`, base the 'Not now' button on `!th.n && th.ev !== 'parade'` rather than the `first` flag so that backing out of Part 1 of a town event via the new Back button (`leaveGame()`) still lets the player postpone the event.

# What was done about it

## code
- "Not now" after stepping back out of the first part of a town event: done as suggested.
- Since round 2: closing the page during the parade no longer skips its ending. To keep new things coming in the later hours, marvels come in pairs once all have been seen, residents earn names, and the town favours trouble not seen yet.
