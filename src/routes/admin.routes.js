const express = require('express');
const router = express.Router();
const botController = require('../controllers/bot.controller');
const adminController = require('../controllers/admin.controller'); // ← ADD THIS
const { protect, restrictTo } = require('../middleware/auth.middleware');

// All routes require authentication AND admin role
router.use(protect);
router.use(restrictTo('admin'));

// Data routes
router.get('/data/:table', adminController.getTableData);


// Bot management
router.post('/bots', botController.createBot);
router.put('/bots/:id', botController.updateBot);
router.delete('/bots/:id', botController.deleteBot);
router.get('/subscriptions', botController.getAllSubscriptions);

module.exports = router;