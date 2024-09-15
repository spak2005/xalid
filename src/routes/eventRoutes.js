// src/routes/eventRoutes.js
const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const authenticateToken = require('../middlewares/authMiddleware');

// Routes
router.post('/', authenticateToken, eventController.createEvent);
router.get('/', authenticateToken, eventController.getEvents);
router.get('/:eventId', authenticateToken, eventController.getEventById);
// Add other routes as needed

module.exports = router;
