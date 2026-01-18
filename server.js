// require('dotenv').config();

const { app, server, io } = require('./config/appConfig');
const notificationRoutes = require('./routes/notificationRoutes');
const {setDriverSocket} = require('./services/driverservice');

// REST routes (optional for notifications)
const express = require('express');
const cors = require('cors');
app.use(cors());
app.use('/api/v1/notifications', notificationRoutes);
app.use(express.static('public'));

// SOCKET.IO LOGIC
io.on('connection', (socket) => {
  // console.log('🔌 New client connected:', socket.id);

  console.log('Socket connected:', socket.id, 'from', socket.handshake.headers.origin);

  // DRIVER SOCKET LOGIN
  socket.on('driver-login', async (data) => {
    try {
      const { driverId } = data || {};

      if (!driverId) {
        socket.emit('login-failure', {
          message: 'Driver ID missing',
        });
        return;
      }

      await setDriverSocket(driverId, socket.id);

      console.log(`🚗 Driver ${driverId} registered with socket ${socket.id}`);

      socket.emit('login-success', {
        message: 'Driver logged in successfully via websocket',
        driverId,
      });
    } catch (error) {
      console.error('Driver socket login failed:', error);

      socket.emit('login-failure', {
        message: 'Driver login failed via websocket',
      });
    }
  });

  // DISCONNECT
 socket.on('disconnect', async () => {
  try {
    const driverId = await locationService.getDriverIdBySocket(socket.id);

    if (driverId) {
      // ❌ remove socket mapping
      await locationService.deleteDriverSocket(driverId);

      // ❌ remove driver from GEO
      await redisClient.zRem('drivers', driverId);

      console.log(`❌ Driver ${driverId} removed from Redis (socket + GEO)`);
    } else {
      console.log('❌ Socket disconnected (no driver mapped):', socket.id);
    }
  } catch (error) {
    console.error('Socket disconnect error:', error);
  }
});




  console.log('Driver socket connected:', socket.id);
   socket.on('accept-ride', async ({ bookingId ,token}) => {
    try {
      // find driverId from socketId
      const driverId = await getDriverIdBySocket(socket.id);

      if (!driverId) return;

      // notify backend
      await axios.post(
        'http://localhost:4000/api/v1/driver/confirm',
        { bookingId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          }
        }
      );

      socket.emit('ride-accepted', { bookingId ,token});
    } catch (err) {
      socket.emit('ride-failed', { message: err.message });
    }
  });
});

// START SERVER

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`🚀 WebSocket server running on port ${PORT}`);
});


