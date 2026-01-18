const express = require('express');
const http = require('http');
const cors = require('cors');
const socketIo=require('socket.io');
const app= express();
const server = http.createServer(app);

const io = socketIo(server,
    {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket) => {
        console.log('New client connected', socket.id);

        socket.on('disconnect', () => {
            console.log('Client disconnected', socket.id);
        });
    }
);
app.use(cors());
app.use(express.json());

module.exports={app,server,io};