const express = require('express');
const router = express.Router();
const attController = require('../controllers/attendanceController');
const verifyToken = require('../middleware/authMiddleware');

router.use(verifyToken); // Proteksi Token

router.get('/', attController.getAll);
router.post('/', attController.create);
router.put('/:id', attController.update);
router.delete('/:id', attController.delete);

module.exports = router;