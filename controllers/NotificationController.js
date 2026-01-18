const {io}=require('../config/appConfig');
const {getDriverSocket} = require('../services/driverservice');

const notifyDrivers =  async (req, res) => {

    try {
        const {rideId,rideInfo,driverIds}=req.body;

    const notificationData={
        rideId,
        rideInfo,
        timeStamp: new Date().toISOString(),
        driverIds,
    };

    const notifiedDrivers=[];
    const failedDrivers=[];
    for(const driverId of driverIds){
        const socketId = await getDriverSocket(driverId);
        if(socketId){
            console.log(notificationData);
            io.to(socketId).emit('new-ride-notification', notificationData);
            notifiedDrivers.push(driverId);
        }
        else{
            failedDrivers.push(driverId);
        }
    }

    const result ={
        notifiedDrivers,
        failedDrivers,
        totalNotified: notifiedDrivers.length,
        totalFailed: failedDrivers.length,
    };

    if(failedDrivers.length>0){
        return res.status(207).json({
            message: 'Some notifications failed to send',
            data: result,
        });
    }

    return res.status(200).json({
        data:{rideId, ...result},
        success: true,
        message: 'Notifications sent successfully to all drivers',
        error: null,
        
    });
    } catch (error) {
        console.error('Error notifying drivers:', error);
        return res.status(500).json({
            message: 'Internal server error while notifying drivers',
            error: error.message,
        });
    }
};


const removeRideNotification = async (req, res) => {

    try {
      const { rideId, driverIds } = req.body;
      
      if (!rideId || !driverIds || !Array.isArray(driverIds)) {
        return res.status(400).send({
          data: null,
          success: false,
          error: 'Ride ID and driver IDs array are required',
          message: null
        });
      }
  
      const removalData = {
        rideId,
        timestamp: new Date().toISOString()
      };
  
      const notifiedDrivers = [];
      const failedDrivers = [];
  
      for (const driverId of driverIds) {
        const socketId = await getDriverSocket(driverId);
        
        if (socketId && io.sockets.sockets.has(socketId)) {
          io.to(socketId).emit('remove-ride-notification', removalData);
          notifiedDrivers.push(driverId);
        } else {
          failedDrivers.push(driverId);
        }
      }
  
      console.log(`Removed ride notification ${rideId} from ${notifiedDrivers.length} drivers`);
  
      const result = {
        notifiedDrivers,
        failedDrivers,
        totalRequested: driverIds.length,
        totalNotified: notifiedDrivers.length
      };
      
      res.status(200).send({
        data: {
          rideId,
          ...result
        },
        success: true,
        error: null,
        message: "Successfully removed ride notifications"
      });
  
    } catch (error) {
      res.status(500).send({
        data: null,
        success: false,
        error: error.message,
        message: "Failed to remove notifications"
      });
    }
};


module.exports={
    notifyDrivers,
    removeRideNotification
}