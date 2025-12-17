const express = require('express');
const router = express.Router();
const multer = require('multer');
const foodController = require('../controllers/foodController');


const upload = multer({ dest: 'uploads/' });
router.post('/predict', upload.single('image'), foodController.detectFood);

module.exports = router;