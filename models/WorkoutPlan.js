const mongoose = require('mongoose');

const workoutPlanSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        required: true, 
        ref: 'User',
        unique: true
    },
    planDays: [{
        title: { type: String, required: true }, // (VD: "Ngày 1: Tập Sức mạnh")
        
        // --- THAY ĐỔI CẤU TRÚC ---
        // 'details' (string) được thay bằng 'exercises' (array)
        exercises: [{
            title: { type: String, required: true }, // (VD: "Chống đẩy")
            reps: { type: String, required: true },  // (VD: "3 hiệp x 10 cái")
            youtubeVideoId: { type: String } // (VD: "IODxDxX7oi4") - Có thể null
        }]
        // -------------------------
    }]
}, { timestamps: true });

module.exports = mongoose.model('WorkoutPlan', workoutPlanSchema);