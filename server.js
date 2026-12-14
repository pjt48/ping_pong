const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  // เข้าร่วมห้องตาม Room ID (ทำให้เล่นหลายคู่พร้อมกันได้)
  socket.on('join-room', (roomId, role) => {
    socket.join(roomId);
    socket.to(roomId).emit('player-status', { role, status: 'connected' });
  });

  // ส่งข้อมูลเซนเซอร์จาก Controller ไปยัง Host ในห้องเดียวกัน
  socket.on('motion-data', ({ roomId, data }) => {
    socket.to(roomId).emit('motion-update', data);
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