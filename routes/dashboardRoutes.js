const express = require('express');
const router = express.Router();
const dashController = require('../controllers/dashboardController');
const verifyToken = require('../middleware/authMiddleware');

router.get('/stats', verifyToken, dashController.getStats);

module.exports = router;