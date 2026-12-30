# Quest island for phones

This puts Quest island at a web address. People add that address to Claude once, then chat through the game in the Claude app on their phone. Each person uses their own Claude account. It works on the web and in Claude Desktop too.

You need free GitHub and Cloudflare accounts. You do this part once.

## Part 1: put it online

1. Unzip this folder on a computer.
2. Go to github.com and sign in. Choose **+**, then **New repository**. Name it `quest-island`, choose **Private** and create it.
3. Choose **uploading an existing file**. Drag in the five files from this folder, not the folder itself. Choose **Commit changes**.
4. Go to dash.cloudflare.com and sign in. Open **Workers & Pages**, then **Create application**, then **GitHub**. Connect GitHub if asked and pick `quest-island`.
5. Keep the name `quest-island`. If it asks for a deploy command, use `npx wrangler deploy`. Choose **Save and Deploy**.
6. When it finishes, open the address it shows, such as `https://quest-island.yourname.workers.dev`. You should see the Quest island page.

Later, to update it, upload the new files to the same repository. Cloudflare puts them online by itself. Only the `main` branch goes live. Use other branches to try things out.

## Part 2: play

Open your web address and tap the two buttons: **Add to Claude**, then **Play!** If Claude asks permission, allow it. Then type in Claude's own message box to chat. On a computer the game opens beside the chat where Claude supports it. On a phone, tap the big **PLAY** to fill the screen.

Do the first button in a web browser. After that it works in the Claude app too.

## Part 3: send it to someone

Send them your web address. It is the same two buttons for them.

## Good to know

- **Fewer permission questions.** When the game is large, people type in Claude's own message box, which needs no permission for the message. The answer still appears in the game. Buttons tapped in the game send a message for the player, so Claude asks first, and some phones only offer "Allow once". Claude can also ask before it uses the game's answers or maps. For those, people can choose **Always allow**, or set it under Customize, Connectors, Quest island.
- **One-press shortcut.** On accounts that have it, Quest island is listed on Claude's Artifacts page, where people can open it or pin it to the sidebar. After an update this can take about two hours to appear. To see it sooner, open the connector in Claude and choose **Refresh tools list** from its three-dot menu.
- **Past chats.** The Library asks Claude to look through the person's own past chats. That needs a paid Claude plan with "Search and reference chats" switched on.
- **What you store.** Messages sent from the game, Claude's answers, maps and one-line summaries of any past chats brought into the Library. They sit in your Cloudflare account under each player's private island code. The Library map is dropped after 7 days, and an island not used for 90 days is deleted.
- **Before you open it to the public,** add your own privacy notice. You are responsible for what people type into it.
- **Island codes.** Anyone with a player's code can read and change that island. Claude should open the same island in every chat in the same browser. On another device, the player enters their code. People who share a browser share an island.
- **To take it offline,** delete the `quest-island` Worker in Cloudflare. That deletes the saved islands too.

## Files

`worker.js` is the server and the game. `wrangler.toml` holds the Cloudflare settings. `package.json` names the upload tool. `LICENSES.txt` credits the open-source parts.
