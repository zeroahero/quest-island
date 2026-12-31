You are reviewing the code of Storks, Please Hold, a small browser game in one file, game/index.html. Traffic control for storks. This is the first review of this game: ignore change.diff and the folder base/, they hold nothing about it.

How it plays: flyers follow fixed ways and circle at a lamp. A tap lets one fly on; a tap before it reaches the lamp lets it sail through. One flyer fits in each piece of sky. If the piece is taken, the tap is a promise and the flyer goes when it is free. A crown goes first, then whoever is latest. Wrong order spills one sip of tea, a tangle three, somebody leaving offended three; without tea the shift ends.
In it: 36 shifts, 7 towers, 8 skies, 16 flyers with habits, 12 things for the window sill, 20 finds, an ending, and new skies made by chance after it.

Read the whole file. The first part, up to `/* END SIM */`, holds the rules and can be run in Node; the rest draws, plays sound, saves and handles touch.

The rules this game is built to:
- Never two flyers in one piece of sky. Every timetable can be flown without a spill, and no state is without a way out.
- The second tower, the roof ponds (shifts 6 to 10), has one way in and out. Work out what can go wrong there and whether the player could have seen it coming.
- The later towers (fog, wind, night, fireworks) each have a rule of their own. Check that each does what it says, and whether it asks anything of the player.
- What each flyer and each thing on the sill says it does is what the code does.
- The first tap plays, and the first success is easy. No instructions.
- Only taps, and a slide sideways to turn pages. A touch that becomes an up or down stroke, or is cancelled, is taken back and costs nothing.
- After coming back everything stands as it was and waits for a touch.
- No daily streaks, no loss for staying away, no real money, no faked near misses. Every find has a guarantee.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is damaged. A reload loses at most the shift in progress.

Report what is really wrong for a player: faults, states nobody can leave, progress lost or wrongly given, rules broken, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
