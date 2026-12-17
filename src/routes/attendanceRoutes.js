// src/routes/attendanceRoutes.js
const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const authenticateToken = require('../middlewares/authMiddleware');

router.post('/checkin', authenticateToken, attendanceController.checkIn);
router.get('/:eventId', authenticateToken, attendanceController.getAttendanceRecords);


module.exports = router;
