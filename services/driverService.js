const redisClient = require('../utils/redisClient');

const setDriverSocket = async (driverId, socketId) => {
  try {
    if (!driverId || !socketId) {
      throw new Error('driverId or socketId missing');
    }

    await redisClient.hSet(
      'driverSockets',
      driverId.toString(),
      socketId
    );

    console.log(`✅ Driver ${driverId} mapped to socket ${socketId}`);
  } catch (error) {
    console.error(
      '❌ Error setting driver socket in websocket service:',
      error
    );
  }
};

const getDriverSocket = async (driverId) => {
  try {
    return await redisClient.hGet(
      'driverSockets',
      driverId.toString()
    );
  } catch (error) {
    console.error('❌ Error getting driver socket:', error);
    return null;
  }
};

const removeDriverSocket = async (socketId) => {
  try {
    const driverSockets = await redisClient.hGetAll('driverSockets');

    const driverId = Object.keys(driverSockets).find(
      (key) => driverSockets[key] === socketId
    );

    if (driverId) {
      await redisClient.hDel('driverSockets', driverId);
      console.log(`🧹 Removed socket for driver ${driverId}`);
    }
  } catch (error) {
    console.error('❌ Error removing driver socket:', error);
  }
};

const getDriverIdBySocket = async (socketId) => {
  try {
    const driverSockets = await redisClient.hGetAll('driverSockets');

    return Object.entries(driverSockets).find(
      ([, value]) => value === socketId
    )?.[0];
  } catch (error) {
    console.error('❌ Error getting driver ID by socket:', error);
    return null;
  }
};

module.exports = {
  setDriverSocket,
  getDriverSocket,
  removeDriverSocket,
  getDriverIdBySocket,
 
};
