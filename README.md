# I . BET . IA — Online & Bot Arena

The main game is served from `public/index.html`. It contains the original I . BET . IA interface and game engine, including local bot battles and room-code multiplayer. The Socket.IO server is in `server.js`.

## Run locally (Windows)

1. Install Node.js 18 or newer.
2. Open PowerShell in this project folder (the folder containing `package.json`).
3. Run `npm install`, then `npm start`.
4. Open `http://localhost:3000`.
5. Create a room in one browser and join its code from another browser/device. For bot practice, choose **Play with bots** on the same home screen.

## Deploy for worldwide room-code play

Deploy the complete repository as a Node.js web service (not GitHub Pages) on Render or another host that supports persistent Node processes and WebSockets.

- Build command: `npm install`
- Start command: `npm start`
- Runtime: Node.js 18+
- Use the service's public HTTPS URL as the game URL.
- The game page and Socket.IO endpoint must be served by the same service/origin.
- Do not deploy only the static `public` folder to GitHub Pages; GitHub Pages cannot run this Socket.IO server.

## Included

- One home screen for creating/joining online rooms and starting bot practice.
- Room codes, player names and up to 6 connected players.
- Original client-side game engine, card artwork, turn flow, bot difficulty levels, Soul Bet and Golden Bar mechanics already present in the supplied game file.
- Socket.IO room relay for shared game state, player actions and private hand snapshots.
- Health endpoint at `/health`.

## Important limitations

This is a working first-stage online integration, not a cheat-proof competitive backend. The room host's browser runs the game rules and publishes shared state; the server relays messages but does not independently validate card choices, coins, Soul Bet, Golden Bar or winners. The host must remain connected; if the host disconnects, the room closes. Do not use this version for paid games, real-money play or prizes. A production-grade version would move the full game engine to the server, validate every action, and add persistent room recovery/reconnection.

The original root `index.html` is kept separate and unchanged.