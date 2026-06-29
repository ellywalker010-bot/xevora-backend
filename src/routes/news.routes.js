const express = require('express');
const router = express.Router();
const newsController = require('../controllers/news.controller');

// Public routes
router.get('/', newsController.getNews);
router.get('/breaking', newsController.getBreakingNews);

module.exports = router;