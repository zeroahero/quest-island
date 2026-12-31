You read the code of Terribly Overdue before and reported seven things. The game was changed since. Read what changed (change.diff) and the code around it, and check your own findings one by one: is each gone, and did the change break something else?

What we did:
1. touch-action none and the feed: kept on purpose. The feed takes the swipe itself in script; real touch swipes up from every screen of the game, in a copy of the feed, all left at once. What you said about the result opening on touch down was right: it now opens on lifting, and not after a stroke.
2. The dive when steering in midair: a touch is only a slide after 110 ms of holding.
3. Stuck steering keys: a key coming up always counts, and a new round clears them.
4. Who is who: hunters and bosses are met when they come near.
5. Losing at night now makes the next night kinder too.
6. The last round is only won with the First Loan delivered, everywhere, and the result card says so.
7. A closing aisle checks for fallen friends once more.
New: Escape or P holds the run, a held run has a button to leave the round, the touch that wakes a held run does only that, keys are shown on a keyboard, the first round needs 4 of 5.

Then report anything else that is really wrong for a player, in the changed parts first. For each, give the line, the exact steps or state, and what the player sees. Leave out style and anything you could not trace to a real effect. Rank them, worst first, and say it plainly if you find nothing.
