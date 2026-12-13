import http from 'node:http';
import app from './app.js';
import env from './config/env.js';
import { connectDB } from './config/db.js';
import { initSocket } from './utils/socket.js';
import { registerBookingSocketHandlers } from './modules/booking/sockets/bookingSocket.js';

const server = http.createServer(app);

initSocket(server, registerBookingSocketHandlers);

async function startServer() {
  await connectDB();
  server.listen(env.port, () => {
    console.log(`[Server] NearMate Module 4 backend listening on http://localhost:${env.port}`);
  });
}

startServer();
