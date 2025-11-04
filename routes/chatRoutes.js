const express = require('express');
const router = express.Router();
const { handleChatMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

// Tất cả API chat đều yêu cầu đăng nhập
router.use(protect);

router.post('/handleChatMessage', handleChatMessage);

module.exports = router;