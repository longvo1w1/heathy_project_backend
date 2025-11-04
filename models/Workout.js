const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  youtubeVideoId: { type: String, required: true },
  thumbnailUrl: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['cardio', 'strength', 'core'] // (Tim mạch, Sức mạnh, Cơ lõi)
  }
});

module.exports = mongoose.model('Workout', workoutSchema);