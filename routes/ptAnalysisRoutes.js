const express = require('express');
const router = express.Router();
const { getAIAnalysis } = require('../controllers/ptAnalysisController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getAIAnalysis); // Dùng GET vì không cần gửi body

module.exports = router;