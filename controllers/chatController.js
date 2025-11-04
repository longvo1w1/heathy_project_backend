const { GoogleGenerativeAI } = require('@google/generative-ai');
const HealthRecord = require('../models/HealthRecord'); // Để lấy thể trạng

// Chỉ khởi tạo genAI ở đây
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

// Bộ nhớ cache để lưu các phiên chat (Key = userId)
const userChatSessions = new Map();

// Hàm để lấy hoặc tạo phiên chat
async function getChatSession(userId) {
  // --- (CHÚ Ý) ---
  // Thiết kế này sẽ cache phiên chat. Nếu người dùng cập nhật hồ sơ sức khỏe,
  // cache này sẽ không tự động cập nhật system prompt mới.
  // Để đơn giản, chúng ta sẽ xóa cache mỗi khi gọi (bạn có thể tối ưu sau):
  if (userChatSessions.has(userId)) {
      userChatSessions.delete(userId); // Xóa cache cũ để nhận prompt mới
  }
  
  // --- PHẦN NÂNG CẤP (CÁ NHÂN HÓA) ---
  // Lấy hồ sơ sức khỏe mới nhất
  const latestRecord = await HealthRecord.findOne({ user: userId }).sort({ createdAt: -1 });
  let systemPrompt =
    'Bạn là "Heathy Coach", một chuyên gia AI về sức khỏe, dinh dưỡng và thể hình. ' +
    'Hãy trả lời các câu hỏi của người dùng một cách thân thiện, dựa trên khoa học. ' +
    'Nếu người dùng hỏi về chủ đề không liên quan (ví dụ: chính trị), hãy lịch sự từ chối.';

  if (latestRecord) {
    systemPrompt +=
      ` Dữ liệu thể trạng MỚI NHẤT của người dùng là: ` +
      `Cân nặng ${latestRecord.weight}kg, ` +
      `Chiều cao ${latestRecord.height}m, ` +
      `BMI ${latestRecord.bmi?.toFixed(1)}, ` +
      `Phân loại: ${latestRecord.bmiClassification}.` +
      ` Hãy dựa vào thông tin này để cá nhân hóa lời khuyên.`;
  }
  
  // --- SỬA LỖI TẠI ĐÂY ---
  // 1. Khởi tạo Model VỚI system prompt
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: systemPrompt, // <-- Đặt system prompt ở đây
  });

  // 2. Bắt đầu chat với LỊCH SỬ TRỐNG
  const chat = model.startChat({
    history: [], // <-- Lịch sử phải trống
  });
  // ----------------------

  userChatSessions.set(userId, chat);
  return chat;
}

// @desc    Xử lý tin nhắn chat
// @route   POST /api/chat
// @access  Private
const handleChatMessage = async (req, res) => {
  const { message } = req.body;
  const userId = req.user._id;

  if (!message) {
    return res.status(400).json({ message: 'Nội dung tin nhắn là bắt buộc' });
  }

  try {
    // 1. Lấy phiên chat (luôn tạo mới để cập nhật thể trạng)
    const chatSession = await getChatSession(userId);

    // 2. Gửi tin nhắn đến Gemini
    const result = await chatSession.sendMessage(message);
    const response = result.response;
    const responseText = response.text();

    // 3. Trả lời về cho Flutter
    res.json({ reply: responseText });
  } catch (error) {
    console.error('Lỗi khi gọi Gemini API:', error);
    res.status(500).json({ message: 'Lỗi từ AI server' });
  }
};

module.exports = { handleChatMessage };