You are reviewing the code of The Cats Are Not Speaking, a small browser game in one file, game/index.html. There is no earlier version of it.

How it plays: a logic puzzle. Cats who have fallen out must each get a place in a room. Each looks along the floor in four straight lines until something blocks the look, and no cat may see another. A patch of sun must hold at least one cat. The number on a cushion is how many cats see it. A bowl must be seen by exactly one cat. Gerald only sits in armchairs, and nobody else does; an empty armchair blocks a look. A door has two positions and blocks a different way in each. A mirror turns a look around a corner. Low tables block every cat but the small ones. Every cat must see a dog. The kitten lies in a cot and must be seen by its mother. The robot moves one place along its path for each cat that has a place.
In it: 120 rooms in 8 homes, a room of the day, a last room where the rule turns round, and fresh rooms made on the device in three strengths.

Read the whole file. The part between `/* SIM` and `/* END SIM */` holds the rules, two solvers and the maker of rooms; the rest holds the rooms, draws, plays sound, saves and handles touch.

The rules this game is built to:
- Every room has exactly one answer, and it can be reached by reasoning, never by guessing. This includes the room of the day and every fresh room. Work out for yourself whether the solvers keep to the same rules as the play.
- The lamp gives the next thing to think about and the reason. What it says is always true for the room as it stands, also when cats stand wrongly.
- What is drawn in a room is exactly what it asks for. The words on the cards agree with the code.
- It opens straight on a room, without instructions. Until the first press it plays itself, and nothing of that is saved.
- No clock, no losing, no streaks, nothing lost for staying away. Undo is free and takes back exactly one step.
- The room of the day is the same for everybody on the same date.
- It becomes a page in a feed that is left by swiping up or down. Nothing in the game may use such a swipe. A touch that becomes one ends in `pointercancel`, and then nothing may have been done or lost.
- One file, nothing from the internet, no eval, workers, frames or browser dialogs. Progress is kept in localStorage, and the game must work when that is blocked or the save is old or damaged.
- A phone held upright with one thumb comes first; a laptop with a mouse or keys must work too.

Report what is really wrong for a player: faults, rooms with no answer or more than one, states nobody can leave, untrue help, progress lost or wrongly given, words that say one thing while the code does another. For each, give the line, the exact steps or state, and what the player sees. Follow the code before reporting, and leave out matters of style and anything you could not trace to a real effect. Rank them, worst first. Say what you read and what you did not.
