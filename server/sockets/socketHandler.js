const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');

let io;
const onlineUsers = new Map();

const initSocket = (server) => {
  io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true },
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication error'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch { next(new Error('Invalid token')); }
  });

  io.on('connection', async (socket) => {
    const userId = socket.userId;
    onlineUsers.set(userId, socket.id);
    await User.findByIdAndUpdate(userId, { isOnline: true });
    io.emit('onlineUsers', Array.from(onlineUsers.keys()));

    socket.on('sendMessage', (message) => {
      const receiverId = message.receiver._id || message.receiver;
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) io.to(receiverSocketId).emit('receiveMessage', message);
    });

    socket.on('typing', ({ to, isTyping }) => {
      const sid = onlineUsers.get(to);
      if (sid) io.to(sid).emit('typing', { from: userId, isTyping });
    });

    socket.on('reaction', ({ msgId, emoji, to }) => {
      const sid = onlineUsers.get(to);
      if (sid) io.to(sid).emit('reaction', { msgId, emoji });
    });

    socket.on('deleteMessage', ({ msgId, deleteFor, to }) => {
      // notify the other user so their UI updates too
      if (deleteFor === 'everyone') {
        const sid = onlineUsers.get(to);
        if (sid) io.to(sid).emit('messageDeleted', { msgId, deleteFor: 'everyone' });
        socket.emit('messageDeleted', { msgId, deleteFor: 'everyone' });
      }
      // 'delete for me' only affects sender's UI — no socket needed, handled client-side
    });

    // Whiteboard — broadcast to ALL in room including sender
    socket.on('join-whiteboard', (roomId) => {
      socket.join(roomId);
      socket.emit('whiteboard-joined', roomId);
    });

    socket.on('whiteboard-data', ({ roomId, data }) => {
      // broadcast to everyone in room EXCEPT sender
      socket.to(roomId).emit('whiteboard-data', data);
    });

    socket.on('whiteboard-clear', ({ roomId }) => {
      socket.to(roomId).emit('whiteboard-clear');
    });

    socket.on('whiteboard-cursor', ({ roomId, x, y, username }) => {
      socket.to(roomId).emit('whiteboard-cursor', { x, y, username, userId });
    });

    // Scheduled message delivery
    const deliverScheduled = async () => {
      const now = new Date();
      const due = await Message.find({
        sender: userId, scheduledAt: { $lte: now }, delivered: false,
      }).populate('sender', 'username avatar').populate('receiver', 'username avatar');
      for (const msg of due) {
        msg.delivered = true;
        await msg.save();
        const sid = onlineUsers.get(msg.receiver._id.toString());
        if (sid) io.to(sid).emit('receiveMessage', msg);
        socket.emit('scheduledDelivered', msg);
      }
    };
    const scheduleInterval = setInterval(deliverScheduled, 15000);

    socket.on('disconnect', async () => {
      clearInterval(scheduleInterval);
      onlineUsers.delete(userId);
      await User.findByIdAndUpdate(userId, { isOnline: false });
      io.emit('onlineUsers', Array.from(onlineUsers.keys()));
    });
  });

  return io;
};

const getIO = () => io;
module.exports = { initSocket, getIO };
