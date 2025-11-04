const Workout = require('../models/Workout');
const WorkoutPlan = require('../models/WorkoutPlan'); // <-- Import Model mới

// @desc    Lấy tất cả bài tập (Cho AI tham khảo)
// @route   GET /api/workouts
// @access  Private
const getAllWorkouts = async (req, res) => {
  try {
    const workouts = await Workout.find({});
    res.json(workouts);
  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

// @desc    LẤY KẾ HOẠCH CÁ NHÂN (Cho Tab Tập luyện)
// @route   GET /api/workouts/my-plan
// @access  Private
const getMyWorkoutPlan = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findOne({ user: req.user._id });
    
    if (!plan) {
      // Nếu không có plan, trả về mảng rỗng
      return res.json({ planDays: [] });
    }
    res.json(plan);
  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

module.exports = {
  getAllWorkouts,
  getMyWorkoutPlan, // <-- Xuất API mới
};