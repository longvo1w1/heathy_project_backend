require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');

// Import các routes
const authRoutes = require('./routes/authRoutes');
const healthRecordRoutes = require('./routes/healthRecordRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const workoutRoutes = require('./routes/workoutRoutes'); // <-- THÊM DÒNG NÀY
const recommendationRoutes = require('./routes/recommendationRoutes'); // <-- THÊM DÒNG NÀY
const chatRoutes = require('./routes/chatRoutes');
const ptAnalysisRoutes = require('./routes/ptAnalysisRoutes');
// --- CẬP NHẬT SWAGGER ---
const swaggerUi = require('swagger-ui-express');
// Đọc file JSON đã được tạo tự động
const swaggerDocument = require('./swagger-output.json'); 
// ----------------------------

connectDB();
const app = express();
const cors = require('cors');
app.use(express.json());
app.use(cors());
// --- Routes ---

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Route cho API
app.get('/', (req, res) => {
  res.send('Health App API is running...');
});

app.use('/api/auth', authRoutes);
app.use('/api/health-records', healthRecordRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/workouts', workoutRoutes); // <-- THÊM DÒNG NÀY
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/analysis', ptAnalysisRoutes);
app.use('/api/food', require('./routes/foodRoutes')); 
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server đang chạy trên cổng http://localhost:5000/api-docs/`);
});