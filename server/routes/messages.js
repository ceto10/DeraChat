const express = require('express');
const router = express.Router();
const { getMessages, sendMessage, getScheduled, deleteScheduled, deleteMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.get('/scheduled', protect, getScheduled);
router.get('/:userId', protect, getMessages);
router.post('/', protect, sendMessage);
router.delete('/scheduled/:id', protect, deleteScheduled);
router.delete('/:id', protect, deleteMessage);

module.exports = router;
