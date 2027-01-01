READY

# Fifty Birds, Forty-Nine Chairs (game-44)

Finished from the first evening to the ending, and reviewed once from outside.

## Run and test
- Open `game/index.html`. `node test/check.mjs` checks the page and plays the rules of a few evenings in Node.

## The second version (1 January 2027)
What was thin: nothing to do while the band plays, every round the same round, whoever was out only watched, and crumbs were the only reward. New:
- **While the band plays** (`NUMS`, `numOf`, `opening`, `phrase`): a spotlight that wanders along the ring (stay in it and the ring round you fills: full swing, a flying start at the next stop), an about-turn, a cat that the others don't dare to sit with, a waiter who carries a chair away and sets it down gold, and the turning floor, the dark and the slope as guests in other clubs. Each comes first on an evening of its own. Presents stand on a chair every other round.
- **The back door** (`startDoor`, `doorStep`): once an evening, whoever goes out may step through a revolving door and is in again. Two tries. Not in the last round.
- **The audience** (`gone`, `spot`, `audience`): whoever is out stays and watches from the near edge of the floor, you too.
- **Dares** (`DARES`, `dareCheck`): one for each evening, in small print under the crumbs. The four of a club (two in the last) win its hat. Those hats are never for sale.
- **The wall** (`PHOTOS`, `photo`, `snap`): 24 photographs, each taken by itself the first time it happens, with the bird, the hat and the club of that moment.
- **Odd evenings** (`ODD`) after the ending: nothing but geese, the gold rush, the cat's own evening and six more.

## Checked so far (by the builder, with bots; no real phone, nobody has listened to the sound)
- Rules alone, 10 times each evening: a careful bot gets through 97 of 100 evenings, one like an ordinary person 82 to 91, one that only reacts 76 to 78. The careful ones get into full swing about once an evening, the last one a third of that.
- Whole careers in the real page with reloads in between, at 390x844 and 360x640, one with less movement asked for, and 16 odd evenings: no page errors, no lost save.
- Pictures of every new thing at 390x844, 360x640, 738x870 and 1366x768, and in a screen with the app's spaces, played in real time with real touches.
- Drawing, processor slowed four times, compared with the first version: 50 birds 46 to 49 ms (was 51), spotlight 41 to 45 (was 45 to 49), small rounds with an audience 36 to 45 (was 33 to 43). Chairs, audience, room and floor are laid down as ready pictures (`sprite`, `still`).

- Review of this version: two looks by another Claude, 13 findings and then 4. All were mended but one that is left on purpose: evening 27's dare is hard.

## Weak
- The crowd is thick when 49 chairs stand on a small phone: chairs are about 34 px apart, so a tap takes the nearest free one.
- The rules of a club are only drawn (faces on chairs, a turning floor), never told.

## Must not change
- Nothing uses up or down. A press that turns into a stroke is taken back (`undo` in the script).
- The tune only stops at the end of a phrase, and the bass player never looks up for nothing.
- New numbers never spoil the honest ending: the turn and the cat only move at the start of a phrase.
- The yellow (or teal, or orange) of the player belongs to the player only.

## For the app
- Script: rules, art, sound, words, picture, breaks and ending, play, menus. Save key `fifty-birds-1` (v:1). New in it: `dare`, `ph`, `np`, and in `run` `door`, `glow`, `swing`, `log`; older saves get them empty.
- `save()`, `pause()`, `resume()`, `setMute(on)`, muted is `B.mute`, state in words is `told()`, menu open is `panel`. Sound button `#snd`.
- Safe with `still:()=>true`.
