const express = require('express');
const router = express.Router();
const tradingController = require('../controllers/trading.controller');
const { protect } = require('../middleware/auth.middleware');

// All routes are protected
router.use(protect);

router.get('/open-trades', tradingController.getOpenTrades);
router.get('/stats', tradingController.getStats);
router.get('/history', tradingController.getHistory);

module.exports = router;