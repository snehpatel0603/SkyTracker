const { Server } = require('socket.io');
const config = require('../config');

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: config.clientURL,
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.join('flights');

    socket.on('join:user', (userId) => {
      socket.join(`user:${userId}`);
    });

    socket.on('join:admin', () => {
      socket.join('admins');
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const emitFlightUpdate = (flight) => {
  if (io) {
    io.to('flights').emit('flight:updated', flight);
  }
};

const emitBookingConfirmation = (userId, booking) => {
  if (io) {
    io.to(`user:${userId}`).emit('booking:confirmed', booking);
  }
};

const emitBookingUpdate = (booking) => {
  if (io) {
    io.to('admins').emit('booking:updated', booking);
  }
};

const emitUserBookingUpdate = (userId, booking) => {
  if (io) {
    io.to(`user:${userId}`).emit('booking:updated', booking);
  }
};

module.exports = {
  initSocket,
  emitFlightUpdate,
  emitBookingConfirmation,
  emitBookingUpdate,
  emitUserBookingUpdate,
};
