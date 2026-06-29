const express = require('express');
const router = express.Router();
const testController = require('../controllers/test.controller');

router.get('/pesapal', testController.testPesaPal);

module.exports = router;