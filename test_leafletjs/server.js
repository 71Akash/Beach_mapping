// server.js
const fs = require('fs');
const https = require('https');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
app.use(express.static('public')); // serve public/index.html and public/hmi.html

const PORT = process.env.PORT || 3000;
const HOST_IP = '192.168.0.117'; // <-- REPLACE with your laptop local IP  COLLEGE IP
// const HOST_IP = '192.168.1.7'; // HOME IP
const server = https.createServer({
  key: fs.readFileSync('key.pem'),
  cert: fs.readFileSync('cert.pem')
}, app);

const io = new Server(server);

let pathHistory = []; // stores [[lat, lon, timestamp], ...]
let latestSpiral = [];

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  //Send current spiral to any newly-connected client
   if (latestSpiral.length) {
    socket.emit('spiralPath', latestSpiral);
  }

  socket.on('position', (data) => {
    // { lat, lon, accuracy?, timestamp? }
    const ts = data.timestamp || Date.now();
    pathHistory.push([data.lat, data.lon, ts]);
    io.emit('position', data); // broadcast to all HMIs
  });

  socket.on('spiralPath', (coords) => {
    // coords is array of [lat, lon]
    latestSpiral = Array.isArray(coords) ? coords : [];
    console.log(`Spiral stored: ${latestSpiral.length} points`);
    io.emit('spiralPath', latestSpiral);
  });

  // AMR/Phone requests the latest spiral
  socket.on('requestPath', () => {
    socket.emit('spiralPath', latestSpiral);
  });

  // Optional maintenance
  socket.on('clear-path', () => {
    pathHistory = [];
    io.emit('path-cleared');
  });

  socket.on('save-path', () => {
    fs.writeFileSync('saved_path.json', JSON.stringify(pathHistory, null, 2));
    socket.emit('saved', { ok: true });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`HTTPS + Socket.IO server: https://${HOST_IP}:${PORT}`);
});