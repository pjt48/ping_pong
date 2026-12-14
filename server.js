const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  socket.on('join-room', (roomId, role) => {
    socket.join(roomId);
    socket.to(roomId).emit('player-status', { role, status: 'connected' });
  });

  // ส่งข้อมูลเซนเซอร์ (แกน X, Y, การหมุน, แรงเหวี่ยง)
  socket.on('motion-data', ({ roomId, data }) => {
    socket.to(roomId).emit('motion-update', data);
  });

  // คำสั่งเริ่ม (START) หรือ จบเกม (END)
  socket.on('game-control', ({ roomId, action }) => {
    io.to(roomId).emit('game-control', action);
  });

  socket.on('disconnecting', () => {
    for (const room of socket.rooms) {
      if (room !== socket.id) {
        socket.to(room).emit('player-status', { status: 'disconnected' });
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});