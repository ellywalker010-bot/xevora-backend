const express = require('express');
const router = express.Router();
const botController = require('../controllers/bot.controller');
const { protect } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(protect);

router.get('/', botController.getBots);
router.get('/featured', botController.getFeaturedBots);
router.get('/my-bots', botController.getMyBots);
router.get('/:id', botController.getBotById);
router.post('/:id/subscribe', botController.subscribeToBot);
router.post('/:id/unsubscribe', botController.unsubscribeFromBot);

module.exports = router;