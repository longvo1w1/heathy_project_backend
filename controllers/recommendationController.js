const Workout = require('../models/Workout');
const HealthRecord = require('../models/HealthRecord');

// @desc    Lấy các bài tập gợi ý
// @route   GET /api/recommendations
// @access  Private
const getRecommendations = async (req, res) => {
  try {
    // 1. Lấy bản ghi sức khỏe mới nhất của người dùng
    const latestRecord = await HealthRecord.findOne({ user: req.user._id })
                                           .sort({ createdAt: -1 });

    if (!latestRecord) {
      // Nếu không có hồ sơ, trả về tất cả
      const allWorkouts = await Workout.find({});
      return res.json(allWorkouts);
    }

    // 2. Phân tích thể trạng (BMI)
    const classification = latestRecord.bmiClassification;
    let query = {}; // Truy vấn MongoDB

    if (classification === 'Gầy') {
      // Gợi ý bài tập sức mạnh (strength)
      query = { category: 'strength' };
    } else if (classification === 'Thừa cân' || classification === 'Béo phì') {
      // Gợi ý bài tập cardio và cơ lõi (core)
      query = { $or: [{ category: 'cardio' }, { category: 'core' }] };
    } else {
      // (Bình thường) - Lấy ngẫu nhiên
      query = {}; // Lấy tất cả
    }

    // 3. Lấy bài tập phù hợp
    const recommendedWorkouts = await Workout.find(query);
    res.json(recommendedWorkouts);

  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

module.exports = {
  getRecommendations,
};