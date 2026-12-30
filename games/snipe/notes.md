# Snipe the Animals: notes

- `engine/` is the game as it was made, unchanged. Take a newer version by copying the files over.
- `app.js`, `page.html` and `style.css` are the screen around it, made for the feed.
- **It comes from a private repository.** Ask before this folder, or a `worker.js` built with it, goes anywhere public.
- `engine/three.min.js` is three.js (MIT). Its licence is in `licences/`.
- Hold to aim, let go to shoot. The rarest animal has a sign over it. The hunter never shoots alone.
- The title scene stays until `play()`. `still()` is true while something hatches, in the zoo and in the panel.
- What Claude says shows in the white bubble. Nothing in it is written by us.
- Every catch is saved the moment it happens (`luck.js`).
- The odds on screen are made up to be flattering. Claude's card says so.
- With no 3D it says so plainly, and swiping still works.
