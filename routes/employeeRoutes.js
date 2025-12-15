const express = require('express');
const router = express.Router();
const empController = require('../controllers/employeeController');
const verifyToken = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/', empController.getAll);
router.post('/', empController.createEmployee);
router.put('/:id', empController.updateEmployee);
router.delete('/:id', empController.deleteEmployee);
// Absensi Route
router.get('/attendance', empController.getAttendanceList);

module.exports = router;