// src/routes/qrRoutes.js
const express = require('express');
const router = express.Router();
const qrController = require('../controllers/qrController');
const authenticateToken = require('../middlewares/authMiddleware');

router.get('/:eventId', authenticateToken, qrController.getQRCode);
// Route for QR code verification
router.post('/verify', authenticateToken, qrController.verifyQRCode);

module.exports = router;
