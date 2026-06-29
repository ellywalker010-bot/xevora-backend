const express = require('express');
const router = express.Router();
const signalController = require('../controllers/signal.controller');
const { protect } = require('../middleware/auth.middleware');

// All routes are protected
router.use(protect);

router.get('/daily', signalController.getDailySignal);

module.exports = router;