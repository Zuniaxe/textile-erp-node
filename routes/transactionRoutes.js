const express = require('express');
const router = express.Router();
const trxController = require('../controllers/transactionController');
const verifyToken = require('../middleware/authMiddleware');

router.use(verifyToken); // Semua route di bawah butuh Token

router.get('/list', trxController.getList);
router.post('/', trxController.createTransaction);
router.put('/:id/pay', trxController.payTransaction);
router.delete('/:id', trxController.deleteTransaction);

module.exports = router;