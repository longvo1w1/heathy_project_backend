const express = require('express');
const router = express.Router();
const {
  createHealthRecord,
  getMyHealthRecords,
  deleteHealthRecord,
} = require('../controllers/healthRecordController');
const { protect } = require('../middleware/authMiddleware');
router.use(protect);
router.post('/createHealthRecord', createHealthRecord);
router.get('/getMyHealthRecords', getMyHealthRecords);


router.delete('/:id', deleteHealthRecord);
// router.put('/:id', updateHealthRecord); 

module.exports = router;