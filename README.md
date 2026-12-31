# Quest Island

A feed of small, odd games that you play inside Claude. Swipe up or down and the next one fills the screen. Each is made for one thumb, starts at once, and waits exactly as you left it when you swipe away.

<table><tr>
<td align="center" valign="top" width="25%"><a href="games/hill-tide/README.md"><img src="games/hill-tide/peek.jpg" alt="Hill Tide" width="180"></a><br><b>Hill Tide</b><br>Surf hills that roll, on a front door</td>
<td align="center" valign="top" width="25%"><a href="games/moon-crumbs/README.md"><img src="games/moon-crumbs/peek.jpg" alt="Moon crumbs" width="180"></a><br><b>Moon crumbs</b><br>Topple crystal spires, feed one little moon</td>
<td align="center" valign="top" width="25%"><a href="games/the-parrot-said-so/README.md"><img src="games/the-parrot-said-so/peek.jpg" alt="The Parrot Said So" width="180"></a><br><b>The Parrot Said So</b><br>Obey the captain. Not the parrot</td>
<td align="center" valign="top" width="25%"><a href="games/one-claw-on-the-wheel/README.md"><img src="games/one-claw-on-the-wheel/peek.jpg" alt="One Claw on the Wheel" width="180"></a><br><b>One Claw on the Wheel</b><br>A crab, a ferry, and only one claw</td>
</tr><tr>
<td align="center" valign="top" width="25%"><a href="games/terribly-overdue/README.md"><img src="games/terribly-overdue/peek.jpg" alt="Terribly Overdue" width="180"></a><br><b>Terribly Overdue</b><br>Run from wild library books, carry friends out</td>
<td align="center" valign="top" width="25%"><a href="games/fifty-birds/README.md"><img src="games/fifty-birds/peek.jpg" alt="Fifty Birds, Forty-Nine Chairs" width="180"></a><br><b>Fifty Birds, Forty-Nine Chairs</b><br>Musical chairs in a jazz club for birds</td>
<td align="center" valign="top" width="25%"><a href="games/the-picnic-will-go-ahead/README.md"><img src="games/the-picnic-will-go-ahead/peek.jpg" alt="The Picnic Will Go Ahead" width="180"></a><br><b>The Picnic Will Go Ahead</b><br>One blanket, one trifle, all the weather</td>
<td align="center" valign="top" width="25%"><a href="games/stand-perfectly-still/README.md"><img src="games/stand-perfectly-still/peek.jpg" alt="Stand Perfectly Still" width="180"></a><br><b>Stand Perfectly Still</b><br>Prank the guards, never be seen moving</td>
</tr></table>

**[See all the games](games/INDEX.md)**, with the number, name and place of each. Every game has a page of its own with a picture and how it plays.

The first thing in the feed is **The little room**, a cosy talking game where you sit down with a character and Claude answers. [How it works, and what it keeps](THE-LITTLE-ROOM.md).

## Play

Open the web address and tap the two buttons: **Add to Claude**, then **Open it**. If Claude asks permission, allow it. It is for adults.

## Find your way

| Where | What it is |
| --- | --- |
| [`games/`](games/INDEX.md) | One folder for each game that is in the feed |
| Branches `game-1`, `game-2` and so on | Where each game is made: the finished game as one file, how to test it, and what is still weak |
| `feed/` | Swiping between games, the names over the picture, and favorites |
| `src/` | The little room, and the server |
| `shared/` | What every game plugs into |
| `tests/` | Checks that play the games in a pretend Claude app |
| `worker.js` | Everything put together, the one file that goes online. Made by `build.mjs`, never by hand |

## Change it

- **A game:** on its own branch, then bring it in. [How to add or update a game](games/README.md)
- **The rest:** [what each file holds, and how to test it](THE-LITTLE-ROOM.md#change-it)
- **What was decided, and must stay true:** [`CLAUDE.md`](CLAUDE.md)

`main` is what people play. Cloudflare puts it online by itself, so nothing goes there unfinished.

Licences are in [`LICENSES.txt`](LICENSES.txt) and in the folders of the games that need one.
