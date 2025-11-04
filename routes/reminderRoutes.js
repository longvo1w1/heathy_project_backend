const express = require('express');
const router = express.Router();
const {
  createReminder,
  getMyReminders,
  updateReminder,
  deleteReminder,
} = require('../controllers/reminderController');
const { protect } = require('../middleware/authMiddleware');
router.use(protect);

router.route('/reminders')
  .post(createReminder)
  .get(getMyReminders);

router.route('/reminders/:id')
  .put(updateReminder)
  .delete(deleteReminder);

module.exports = router;