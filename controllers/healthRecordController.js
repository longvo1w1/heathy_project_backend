const HealthRecord = require('../models/HealthRecord');

// @desc    Tạo bản ghi sức khỏe mới (Chức năng 2)
// @route   POST /api/health-records
const createHealthRecord = async (req, res) => {
  const { weight, height, bloodPressure, heartRate, bloodSugar } = req.body;
  try {
    const record = new HealthRecord({
      user: req.user._id,
      weight, height, bloodPressure, heartRate, bloodSugar,
    });
    const createdRecord = await record.save();
    
    // (Chức năng 7: Cảnh báo)
    let warnings = [];
    if (heartRate > 100) warnings.push("Nhịp tim cao bất thường");
    if (bloodSugar > 125) warnings.push("Đường huyết cao");
    if (createdRecord.bmiClassification === 'Béo phì') warnings.push("Chỉ số BMI ở mức béo phì");

    res.status(201).json({
        record: createdRecord,
        warnings: warnings
    });
  } catch (error) {
    res.status(400).json({ message: `Lỗi: ${error.message}` });
  }
};

// @desc    Lấy tất cả bản ghi sức khỏe của người dùng (Chức năng 2)
// @route   GET /api/health-records
const getMyHealthRecords = async (req, res) => {
  try {
    const records = await HealthRecord.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

// @desc    Xóa bản ghi sức khỏe (Chức năng 2)
// @route   DELETE /api/health-records/:id
const deleteHealthRecord = async (req, res) => {
  try {
    const record = await HealthRecord.findById(req.params.id);
    if (record) {
      if (record.user.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Không được phép' });
      }
      await record.deleteOne();
      res.json({ message: 'Bản ghi đã được xóa' });
    } else {
      res.status(404).json({ message: 'Không tìm thấy bản ghi' });
    }
  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

module.exports = {
  createHealthRecord,
  getMyHealthRecords,
  deleteHealthRecord,
};