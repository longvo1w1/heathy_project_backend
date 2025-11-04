const swaggerAutogen = require('swagger-autogen')();

// Đây là file JSON sẽ được tạo ra
const outputFile = './swagger-output.json'; 
// Đây là các file routes của bạn
const routes = [
  './routes/authRoutes.js',
  './routes/healthRecordRoutes.js',
  './routes/reminderRoutes.js',
  './routes/workoutRoutes.js', // <-- THÊM DÒNG NÀY
  './routes/recommendationRoutes.js', // <-- THÊM DÒNG NÀY
  './routes/chatRoutes.js',
  './routes/ptAnalysisRoutes.js'
];

const doc = {
  info: {
    title: 'Health App API',
    description: 'Tài liệu API cho ứng dụng Sức khỏe (Healthy App)',
    version: '1.0.0',
  },
  host: 'localhost:5000', // Host và cổng backend của bạn
  basePath: '/api', // Tiền tố chung của API
  schemes: ['http'],
  consumes: ['application/json'],
  produces: ['application/json'],
  // Định nghĩa bảo mật (JWT)
  securityDefinitions: {
    bearerAuth: {
      type: 'apiKey',
      name: 'Authorization', // Tên của header
      in: 'header',
      description: 'Nhập JWT token (ví dụ: "Bearer eyJhbG...")'
    }
  },
  security: [
    {
      bearerAuth: [] // Áp dụng bảo mật này cho toàn bộ API
    }
  ]
};

// Chạy hàm để tạo file swagger.json
swaggerAutogen(outputFile, routes, doc).then(() => {
    console.log('File swagger-output.json đã được tạo thành công.');
});