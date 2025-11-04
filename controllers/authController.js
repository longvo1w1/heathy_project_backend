const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Hàm trợ giúp để sinh token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Đăng ký người dùng mới
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email đã tồn tại' });
    }
    const user = await User.create({ name, email, password });
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      settings: user.settings,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

// @desc    Đăng nhập người dùng
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        settings: user.settings,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
    }
  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

// @desc    Lấy hồ sơ người dùng (để xem cài đặt)
// @route   GET /api/auth/profile
const getUserProfile = async (req, res) => {
  if (req.user) {
    res.json({
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      settings: req.user.settings,
    });
  } else {
    res.status(404).json({ message: 'Không tìm thấy người dùng' });
  }
};

// @desc    Cập nhật hồ sơ/cài đặt (Chức năng 10)
// @route   PUT /api/auth/profile
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      user.name = req.body.name || user.name;
      if (req.body.settings) {
        user.settings.language = req.body.settings.language || user.settings.language;
        user.settings.unit = req.body.settings.unit || user.settings.unit;
        user.settings.notificationsEnabled = req.body.settings.notificationsEnabled !== undefined 
            ? req.body.settings.notificationsEnabled 
            : user.settings.notificationsEnabled;
      }
      if (req.body.password) {
        user.password = req.body.password;
      }
      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        settings: updatedUser.settings,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }
  } catch (error) {
    res.status(500).json({ message: `Lỗi server: ${error.message}` });
  }
};

module.exports = { registerUser, loginUser, getUserProfile, updateUserProfile };