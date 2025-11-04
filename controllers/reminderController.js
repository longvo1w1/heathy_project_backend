const Reminder = require('../models/Reminder');

// @desc    Tạo nhắc nhở mới
// @route   POST /api/reminders
// @access  Private
const createReminder = async (req, res) => {
  const { type, time, cycle, isActive } = req.body;

  try {
    if (!type || !time) {
      return res.status(400).json({ message: 'Vui lòng cung cấp loại và thời gian' });
    }

    const reminder = new Reminder({
      user: req.user._id, 
      type,
      time,
      cycle,
      isActive,
    });

    const createdReminder = await reminder.save();
    res.status(201).json(createdReminder);

  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

// @desc    Lấy tất cả nhắc nhở của người dùng
// @route   GET /api/reminders
// @access  Private
const getMyReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ user: req.user._id }).sort({ time: 'asc' });
    res.json(reminders);
  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

// @desc    Cập nhật nhắc nhở (Bật/Tắt, đổi giờ)
// @route   PUT /api/reminders/:id
// @access  Private
const updateReminder = async (req, res) => {
  const { time, cycle, isActive } = req.body;

  try {
    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({ message: 'Không tìm thấy nhắc nhở' });
    }

    if (reminder.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Không được phép' });
    }

    reminder.time = time || reminder.time;
    reminder.cycle = cycle || reminder.cycle;
    if (isActive !== undefined) {
      reminder.isActive = isActive;
    }

    const updatedReminder = await reminder.save();
    res.json(updatedReminder);

  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

// @desc    Xóa nhắc nhở
// @route   DELETE /api/reminders/:id
// @access  Private
const deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({ message: 'Không tìm thấy nhắc nhở' });
    }

    // Đảm bảo đúng chủ sở hữu
    if (reminder.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Không được phép' });
    }

    await reminder.deleteOne();
    res.json({ message: 'Nhắc nhở đã được xóa' });

  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};


module.exports = {
  createReminder,
  getMyReminders,
  updateReminder,
  deleteReminder,
};