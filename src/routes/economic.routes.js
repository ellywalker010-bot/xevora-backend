const express = require('express');
const router = express.Router();
const economicController = require('../controllers/economic.controller');

router.get('/events', economicController.getEvents);
router.get('/high-impact', economicController.getHighImpactEvents);
router.get('/today', economicController.getTodayEvents);
router.get('/impact/:level', economicController.getEventsByImpact);

module.exports = router;