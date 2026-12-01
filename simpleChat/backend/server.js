const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Default Vite React port
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log(`⚡ User Connected: ${socket.id}`);

  // User joins a specific room
  socket.on('join_room', (room) => {
    socket.join(room);
    console.log(`User ID: ${socket.id} joined room: ${room}`);
  });

  // User sends a message
  socket.on('send_message', (data) => {
    // Broadcast the message to everyone in the room except sender
    socket.to(data.room).emit('receive_message', data);
  });

  // User disconnects
  socket.on('disconnect', () => {
    console.log(`❌ User Disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});