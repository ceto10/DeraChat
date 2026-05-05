const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content:     { type: String, required: true, trim: true },
  read:        { type: Boolean, default: false },
  reactions:   { type: Map, of: Number, default: {} },
  scheduledAt: { type: Date, default: null },
  delivered:   { type: Boolean, default: false },
  deletedFor:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
