// src/routes/eventRoutes.js
const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const authenticateToken = require('../middlewares/authMiddleware');

// Routes
router.post('/', authenticateToken, eventController.createEvent);
router.get('/user', authenticateToken, eventController.getEventsByUser);
router.get('/', authenticateToken, eventController.getEvents);
router.get('/:eventId', authenticateToken, eventController.getEventById);

// Additional event routes as needed (e.g., update, delete)
router.put('/:eventId', authenticateToken, eventController.updateEvent);
router.delete('/:eventId', authenticateToken, eventController.deleteEvent);
module.exports = router;
