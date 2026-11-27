const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.ALLOWED_ORIGIN || true, methods: ['GET', 'POST'] },
  pingInterval: 25000,
  pingTimeout: 20000,
  maxHttpBufferSize: 1e6
});

app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true, service: 'ibetia-multiplayer' }));

// MVP relay: the room creator's browser currently runs the existing game rules.
// The server owns room membership and relays events; it does not yet validate game rules.
const rooms = new Map();
const cleanRoom = value => String(value || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);

io.on('connection', socket => {
  socket.on('room:join', payload => {
    const roomId = cleanRoom(payload && payload.room);
    const create = !!(payload && payload.create);
    const name = String(payload && payload.name || 'Player').trim().slice(0, 14) || 'Player';
    if (!roomId) return socket.emit('room:error', { message: 'Invalid room code.' });

    let room = rooms.get(roomId);
    if (create) {
      if (room) return socket.emit('room:error', { message: 'That room code is already in use. Create another room.' });
      room = { hostId: socket.id, members: new Set(), createdAt: Date.now() };
      rooms.set(roomId, room);
    } else if (!room || !io.sockets.sockets.has(room.hostId)) {
      return socket.emit('room:error', { message: 'Room not found. Check the code or ask the host to create it.' });
    }

    if (room.members.size >= 6) return socket.emit('room:error', { message: 'This room is full (maximum 6 players).' });
    if (socket.data.roomId && socket.data.roomId !== roomId) leaveRoom(socket);
    const existingPlayers = [...room.members].map(id => ({ id, name: io.sockets.sockets.get(id)?.data.playerName || 'Player' }));
    room.members.add(socket.id);
    socket.data.roomId = roomId;
    socket.data.playerName = name;
    socket.join(roomId);

    // The joining browser learns its own socket id; existing members learn about the new player.
    socket.emit('room:players', [...existingPlayers, { id: socket.id, name }]);
    socket.to(roomId).emit('join', { peer: socket.id, sameTab: false, data: { n: name } });
  });

  // Existing client protocol: joining clients announce themselves; only the room host needs this.
  socket.on('join', data => {
    const roomId = socket.data.roomId;
    const room = roomId && rooms.get(roomId);
    if (!room || socket.id === room.hostId) return;
    io.to(room.hostId).emit('join', { peer: socket.id, sameTab: false, data: { n: socket.data.playerName || data?.n || 'Player' } });
  });

  for (const eventName of ['act', 'state', 'hand']) {
    socket.on(eventName, data => {
      const roomId = socket.data.roomId;
      const room = roomId && rooms.get(roomId);
      if (!room) return;
      // Only the host may publish shared state and private hand snapshots.
      if ((eventName === 'state' || eventName === 'hand') && socket.id !== room.hostId) return;
      io.to(roomId).emit(eventName, { peer: socket.id, data });
    });
  }

  socket.on('disconnect', () => leaveRoom(socket));

  function leaveRoom(client) {
    const roomId = client.data.roomId;
    if (!roomId) return;
    const room = rooms.get(roomId);
    client.leave(roomId);
    client.data.roomId = null;
    if (!room) return;
    room.members.delete(client.id);
    if (room.hostId === client.id) {
      io.to(roomId).emit('room:closed', { message: 'The host disconnected.' });
      for (const memberId of room.members) {
        const member = io.sockets.sockets.get(memberId);
        if (member) { member.leave(roomId); member.data.roomId = null; }
      }
      rooms.delete(roomId);
    } else {
      io.to(roomId).emit('room:player-left', { peer: client.id });
      if (room.members.size === 0) rooms.delete(roomId);
    }
  }
});

const port = Number(process.env.PORT || 3000);
server.listen(port, '0.0.0.0', () => console.log(`I . BET . IA multiplayer server listening on ${port}`));
