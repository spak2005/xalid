// src/routes/qrRoutes.js
const express = require('express');
const router = express.Router();
const qrController = require('../controllers/qrController');
const authenticateToken = require('../middlewares/authMiddleware');

router.get('/:eventId', authenticateToken, qrController.getQRCode);

module.exports = router;
