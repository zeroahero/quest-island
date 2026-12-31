You are reviewing the code of Lost and Legged, a small browser game in one file, game/index.html. Run off with the luggage that runs.

How it plays: tap a suitcase and you run to it and claim it. Tap your rug to bring it home. Carry cases off from the other porters' bays with the owner behind you, and slam your shutter in time.
In it: 6 halls, 42 cases in 7 families, 10 porters, 56 jobs, 8 hall events, 6 tools, 12 stubs, 12 people who want a case back, an ending in three runs, and round trips after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- The first tap plays, no instructions stand in front, and the first success is easy.
- Taps only. No drags, holds or scrolling: a swipe up, begun anywhere at any moment, must be free to leave the game, and must cost the player nothing.
- Effects are sized to the success: small for small, huge only for rare.
- Rewards vary, no long dry spells, a guarantee under every random find, and the odds shown are the real ones.
- Something not reached yet is always in sight.
- A run ends cleanly, and the next never starts by itself.
- Nothing is taken while the player is away or in a menu, and nobody can be cleaned out.
- No daily streaks, no loss for staying away, no real money, no faked near misses.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
