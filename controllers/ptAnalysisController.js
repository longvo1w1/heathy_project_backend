const { GoogleGenerativeAI } = require('@google/generative-ai');
const HealthRecord = require('../models/HealthRecord');
const Workout = require('../models/Workout');
const WorkoutPlan = require('../models/WorkoutPlan');
const axios = require('axios'); // <-- 1. IMPORT AXIOS

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY; // <-- 2. LẤY KEY YOUTUBE

// --- HÀM HELPER MỚI ---
// Hàm tìm kiếm video trên YouTube
async function searchYouTube(exerciseName) {
  if (!YOUTUBE_API_KEY) {
    console.warn('Thiếu YOUTUBE_API_KEY, không thể tìm video.');
    return null;
  }
  
  try {
    // Thêm "hướng dẫn" để tăng độ chính xác
    const query = encodeURIComponent(`hướng dẫn tập ${exerciseName}`);
    // Chỉ lấy 1 kết quả, ưu tiên 'relevance' (liên quan nhất)
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=1&order=relevance&key=${YOUTUBE_API_KEY}`;

    const response = await axios.get(url);
    
    if (response.data && response.data.items && response.data.items.length > 0) {
      return response.data.items[0].id.videoId; // Lấy ID của video đầu tiên
    }
    return null; // Không tìm thấy
  } catch (error) {
    console.error(`Lỗi khi tìm YouTube cho [${exerciseName}]:`, error.response?.data?.error?.message || error.message);
    return null; // Trả về null nếu lỗi
  }
}
// --------------------

// @desc    LẤY PHÂN TÍCH VÀ TẠO KẾ HOẠCH MỚI
// @route   GET /api/analysis
// @access  Private
const getAIAnalysis = async (req, res) => {
  const userId = req.user._id;

  try {
    // --- 1. Lấy Thể trạng & Danh sách bài tập ---
    const latestRecord = await HealthRecord.findOne({ user: userId }).sort({ createdAt: -1 });
    const allWorkouts = await Workout.find({});
    const workoutTitles = allWorkouts.map(w => w.title).join(', ');

    let systemPrompt =
      'Bạn là "Heathy Coach", một chuyên gia AI về sức khỏe, dinh dưỡng và thể hình. ' +
      'Hãy trả lời như một huấn luyện viên cá nhân chuyên nghiệp.';

    if (latestRecord) {
      systemPrompt +=
        ` Dữ liệu thể trạng MỚI NHẤT của người dùng là: ` +
        `Cân nặng ${latestRecord.weight}kg, ` +
        `Chiều cao ${latestRecord.height}m, ` +
        `BMI ${latestRecord.bmi?.toFixed(1)}, ` +
        `Phân loại: ${latestRecord.bmiClassification}.` +
        ` Hãy dựa vào thông tin này để cá nhân hóa lời khuyên.`;
    }

    // --- 2. Khởi tạo Model ---
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemPrompt,
    });

    // --- 3. Tạo Prompt Báo cáo (Markdown) ---
    const ptPrompt = `
      Hãy đóng vai là một Huấn luyện viên Cá nhân (PT) chuyên nghiệp.
      Dựa trên dữ liệu thể trạng của tôi, tạo một báo cáo Markdown bao gồm 4 phần:
      # 1. Phân tích Thể trạng
      # 2. Các chỉ số cần chú ý
      # 3. Khuyến nghị Dinh dưỡng & Bổ sung
      # 4. Khuyến nghị Tập luyện
      `;
    
    // --- 4. Tạo Prompt Kế hoạch (JSON) ---
    const planPrompt = `
      Dựa trên cùng một dữ liệu thể trạng, hãy tạo một KẾ HOẠCH TẬP LUYỆN cho 3 ngày (Ngày 1, Ngày 2, Ngày 3) dưới dạng một mảng JSON.
      Chỉ sử dụng các bài tập từ danh sách sau: ${workoutTitles}.
      Định dạng JSON phải CHÍNH XÁC như sau, chỉ trả về mảng JSON, không có văn bản giải thích:
      [
        {
          "title": "Ngày 1: Tập Sức mạnh",
          "exercises": [
            { "name": "Chống đẩy", "reps": "3 hiệp x 10 cái" },
            { "name": "Squat", "reps": "3 hiệp x 12 cái" }
          ]
        },
        {
          "title": "Ngày 2: Cardio/Core",
          "exercises": [
            { "name": "Jumping Jacks", "reps": "5 phút" },
            { "name": "Plank", "reps": "2 hiệp x 60 giây" }
          ]
        }
      ]
      `;
      
    // --- 5. Gọi AI ---
    const [reportResult, planResult] = await Promise.all([
      model.generateContent(ptPrompt),
      model.generateContent(planPrompt)
    ]);
    
    const reportText = reportResult.response.text();
    let planJsonText = planResult.response.text();

    // --- 6. Xử lý Kế hoạch và Lưu vào DB (NÂNG CẤP LOGIC) ---
    try {
      planJsonText = planJsonText.replace(/```json/g, '').replace(/```/g, '').trim();
      const planDaysFromAI = JSON.parse(planJsonText);

      // --- XỬ LÝ VÀ ÁNH XẠ VIDEO ID (LOGIC MỚI) ---
      
      const processedPlanDays = await Promise.all(
        planDaysFromAI.map(async (day) => {
          
          const processedExercises = await Promise.all(
            day.exercises.map(async (ex) => {
              
              let finalVideoId = null;
              
              // 1. Thử tìm trong DB (chính xác)
              let matchedWorkout = allWorkouts.find(w => w.title.toLowerCase() === ex.name.toLowerCase());
              
              // 2. Thử tìm trong DB (linh hoạt)
              if (!matchedWorkout) {
                 matchedWorkout = allWorkouts.find(w => ex.name.toLowerCase().includes(w.title.toLowerCase()));
              }

              if (matchedWorkout) {
                finalVideoId = matchedWorkout.youtubeVideoId; // Lấy từ DB
              } else {
                // 3. Nếu DB không có, GỌI YOUTUBE
                console.log(`[YouTube Search]: Không tìm thấy "${ex.name}" trong DB, đang tìm kiếm...`);
                finalVideoId = await searchYouTube(ex.name); 
              }
              
              return {
                title: ex.name,
                reps: ex.reps,
                youtubeVideoId: finalVideoId 
              };
            }) // Hết map exercises
          ); // Hết Promise.all exercises
          
          return {
            title: day.title,
            exercises: processedExercises
          };
        }) // Hết map planDays
      ); // Hết Promise.all planDays
      // ---------------------------------

      // Cập nhật hoặc Tạo mới Kế hoạch
      await WorkoutPlan.findOneAndUpdate(
        { user: userId },
        { planDays: processedPlanDays },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      res.json({
        report: reportText,
        message: `Đã tạo báo cáo VÀ cập nhật kế hoạch tập luyện (Đã tìm video)!`
      });

    } catch (planError) {
      console.error('Lỗi phân tích JSON hoặc lưu DB:', planError);
      res.json({
        report: reportText,
        message: 'Đã tạo báo cáo (nhưng lỗi khi tạo kế hoạch tập luyện).'
      });
    }

  } catch (error) {
    console.error('Lỗi khi gọi Gemini API (Analysis):', error);
    res.status(500).json({ message: 'Lỗi từ AI server' });
  }
};

module.exports = { getAIAnalysis };