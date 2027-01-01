# The Whale's Barber

Tidy up whales, one breath at a time.

**How it plays:** tap, hold and slide sideways to take barnacles, weed, rope and corks off a whale. Each one that comes off sends a ripple; what the ripple touches lights up and carries the breath on. Clear a whole stretch in one breath and the guest sings the tune back.

**After a visit** you pick a finishing touch: a hat, something for the face, the back or the tail. The guest wears it from then on, and comes to the ending in it. Sometimes a guest asks for one thing last, or two in a row, which pays a pearl. Nib, a small fish, swims past: tap him and he mends the next breath that breaks. When every tool is in the box, pearls furnish the rock.

**In it:** 24 finishing touches, 6 pieces for the shop, 11 guests, each in a color of its own, 16 sorts of things to take off, 43 sittings, 10 hard spots, 9 tools, 3 shrimps with opinions, 10 lodgers, 20 finds, a picture under every guest, an ending, and a night bay after it.

- The whole game is `game/index.html`: one file, no images, no installs, nothing from the internet. Open it in a browser.
- The rules sit in the first part of the script, from `/* SIM` to `/* END SIM */`, and never touch the screen, so they can be run in Node.
- Made for a phone held upright; it also fills a computer window, with a mouse or with keys: arrows choose, Space or Enter takes (hold it), left and right slide, N calls Nib, M for sound.
- Progress is saved in `localStorage`, also in the middle of a sitting.
- Quick checks: `node test/check.mjs`

## What the design keeps to

- It opens on a whale, with no instructions. A drawn hand shows each move once.
- Nothing uses up or down, so a swipe can always leave. What a swipe began is taken back.
- Nobody can fail. A broken breath only starts a new one. Every stretch can be done in one breath.
- No real money, no streaks, no faked near misses. The guests are all played by the computer.
