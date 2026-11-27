# I . BET . IA — Multiplayer starter

This package connects the existing I . BET . IA HTML game to a standalone Node.js + Socket.IO room server. It removes the Claude-specific `claude.use("room")` dependency.

## Run on your Windows PC

1. Install Node.js 18 or newer from https://nodejs.org/ (LTS).
2. Extract this folder.
3. Open PowerShell in this folder (the folder containing `package.json`).
4. Run:

   ```powershell
   npm install
   npm start
   ```

5. Open http://localhost:3000 in your browser.
6. To test two players on the same PC, open a second browser/incognito window, open the same URL, create a room in one window and join its code in the other.

## Put it online for worldwide play

Deploy this entire folder as a Node web service on a host that supports persistent Node.js processes and WebSockets (for example, Render, Railway, or another Node host). Set the start command to `npm start`. Use the public HTTPS URL for the game. Both the game page and Socket.IO server are served from the same service, so no separate client URL/configuration is needed.

## Important current limitation

This is the first multiplayer networking integration, not a production-secure competitive backend. The room creator's browser still runs the existing game rules and publishes the shared state. The server manages rooms and relays actions, but it does **not** independently validate card choices, coin changes, Soul Bet results, Golden Bar results, or winners. A dishonest room host could manipulate a match. The host also needs to remain connected; if the host disconnects, the room closes. Do not use this version for paid games, prizes, or anything involving real money.

A later production version should move the complete game engine into the Node server, persist room state, validate every action server-side, and support host-independent recovery/reconnection.
