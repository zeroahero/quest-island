READY

# Fifty Birds, Forty-Nine Chairs (game-44)

Finished from the first evening to the ending, and reviewed once from outside.

## Run and test
- Open `game/index.html`. `node test/check.mjs` checks the page and plays the rules of a few evenings in Node.

## Checked so far (by the builder, with bots; no real phone, nobody has listened to the sound)
- Rules in Node, two careers each: a careful bot reaches the ending in about 47 to 53 minutes, a middling one in 62 to 69, one that only reacts in 96 to 101 (measured before the review fixes). Before the review fixes, one that taps five times a second got there once in 162 minutes and 115 tries, 53 of them at the very last evening; careful listening takes 36 to 40 tries.
- The whole game in a browser through pointer events, at 390x844 and at 1280x800, to the ending, with six reloads each: no page errors, no lost save.
- Computer windows at 1280x800, 1366x768 and 1920x1080: every club, the three breaks, every card and menu, the pause sign and the ending were looked at. From 900 px wide the floor, the stage, the words and the cards grow with the window, and the club goes on to both walls. The feed's own computer-window test passes.
- Swipes with real touches in a copy of the feed at 390x844 and 360x640: before the first touch, while the band plays, in the middle of a hold, in the silence, while running. All left at once and all stood as before afterwards. The card after an evening, the birds, a break and the ending were swiped the same way at 360x640: all left at once.
- Drawing 50 birds: 7.5 ms a frame with the processor slowed four times.

- Review: one round by Gemini on 31 December 2026, the code and a set of pictures with a sped-up recording, 15 findings. 10 were real and 4 partly real, and these were fixed as far as they were real; 1 was wrong for the feed. The fixed version was checked by the builder only, not reviewed again.

## Weak
- The crowd is thick when 49 chairs stand on a small phone: chairs are about 34 px apart, so a tap takes the nearest free one.
- The rules of a club are only drawn (faces on chairs, a turning floor), never told.

## Must not change
- Nothing uses up or down. A press that turns into a stroke is taken back (`undo` in the script).
- The tune only stops at the end of a phrase, and the bass player never looks up for nothing.
- The yellow (or teal, or orange) of the player belongs to the player only.

## For the app
- Script: rules, art, sound, words, picture, breaks and ending, play, menus. Save key `fifty-birds-1` (v:1).
- `save()`, `pause()`, `resume()`, `setMute(on)`, muted is `B.mute`, state in words is `told()`, menu open is `panel`. Sound button `#snd`.
- Safe with `still:()=>true`.
