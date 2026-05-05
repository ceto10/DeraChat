const Message = require('../models/Message');

exports.getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const myId = req.user._id;
    const messages = await Message.find({
      $and: [
        {
          $or: [
            { sender: myId, receiver: userId },
            { sender: userId, receiver: myId },
          ],
        },
        {
          $or: [
            { scheduledAt: null },
            { scheduledAt: { $lte: new Date() }, delivered: true },
          ],
        },
        // don't show messages deleted for this user
        { deletedFor: { $ne: myId } },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('sender', 'username avatar')
      .populate('receiver', 'username avatar');
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, content, scheduledAt } = req.body;
    if (!receiverId || !content)
      return res.status(400).json({ message: 'receiverId and content required' });

    const msgData = { sender: req.user._id, receiver: receiverId, content };
    if (scheduledAt) {
      msgData.scheduledAt = new Date(scheduledAt);
      msgData.delivered = false;
    }

    const message = await Message.create(msgData);
    const populated = await message.populate([
      { path: 'sender', select: 'username avatar' },
      { path: 'receiver', select: 'username avatar' },
    ]);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getScheduled = async (req, res) => {
  try {
    const msgs = await Message.find({
      sender: req.user._id,
      scheduledAt: { $ne: null },
      delivered: false,
    }).populate('receiver', 'username');
    res.json(msgs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteScheduled = async (req, res) => {
  try {
    const msg = await Message.findOneAndDelete({ _id: req.params.id, sender: req.user._id, delivered: false });
    if (!msg) return res.status(404).json({ message: 'Message not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete a message — "for me" or "for everyone" (sender only)
exports.deleteMessage = async (req, res) => {
  try {
    const myId = req.user._id;
    const { deleteFor } = req.body; // 'me' | 'everyone'
    const msg = await Message.findById(req.params.id);
    if (!msg) return res.status(404).json({ message: 'Message not found' });

    const isSender = msg.sender.toString() === myId.toString();

    if (deleteFor === 'everyone') {
      if (!isSender) return res.status(403).json({ message: 'Only the sender can delete for everyone' });
      await Message.findByIdAndDelete(req.params.id);
      return res.json({ deleted: 'everyone', msgId: req.params.id });
    }

    // delete for me — add myId to deletedFor array
    await Message.findByIdAndUpdate(req.params.id, { $addToSet: { deletedFor: myId } });
    res.json({ deleted: 'me', msgId: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

