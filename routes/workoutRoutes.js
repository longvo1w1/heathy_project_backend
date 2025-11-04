const express = require('express');
const router = express.Router();
const { 
  getAllWorkouts, 
  getMyWorkoutPlan // <-- Import hàm mới
} = require('../controllers/workoutController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/my-plan').get(getMyWorkoutPlan);
router.route('/').get(getAllWorkouts);

module.exports = router;