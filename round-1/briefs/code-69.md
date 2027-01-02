# Read the code of a small word puzzle

The game is one page, `game/index.html`, with everything inside it. It runs in Claude's app on phones and computers, inside a feed of games. You read; you change nothing.

**The game.** A street of two to five shops. Every sign is a real but wrong word, because letters moved to other signs in the night. The window shows what the shop sells. Tap a letter to take it off, tap a gap in another sign to put it in. A letter may leave only if an accepted word is left, and go in only if it makes an accepted word. Some letters travel in pairs, some signs are seen from behind, some streets have letters left over. Nine of those build the name of the last shop.

**Rules it must keep**
- No street can ever get stuck, and every move can be taken back.
- What a player has done is never lost: reloads at any moment, damaged or blocked storage, a wrong clock, two tabs. One save key with `v:1`.
- Nothing from the internet, no `eval`, workers, frames or `import`. No page-wide listeners that keep other parts of the feed from working. A touch that is taken away (`pointercancel`) does nothing.
- `pause()` really stops the loop and the sound, `resume()` starts them once.
- Only one sound switch, remembered. Silent and saving nothing while the game plays itself (`showStart`, `showStep`, `showEnd`), and the real save comes back whole.
- 60 frames a second on an ordinary phone, no growing memory in a long session.
- Usable by keyboard and with a screen reader as far as a picture game can be.
- No rude or hurtful word may appear anywhere, whatever a player tries.

**Report** each fault with the function or line, how it happens step by step, what the player would notice, and how bad it is (high, medium, low). Say what you could not check. Report only what you can show from the code. If a part is sound, say so in one line.
