const express = require('express');
const router = express.Router();
const eaController = require('../controllers/ea.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(protect);

// User routes
router.get('/status', eaController.getEAStatus);
router.post('/trigger', eaController.triggerTrade);
router.get('/logs', eaController.getLogs);

// Admin routes
router.post('/start', restrictTo('admin'), eaController.startEA);
router.post('/stop', restrictTo('admin'), eaController.stopEA);

module.exports = router;