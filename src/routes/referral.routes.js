const express = require('express');
const router = express.Router();
const referralController = require('../controllers/referral.controller');
const { protect } = require('../middleware/auth.middleware');

// Protected routes
router.get('/stats', protect, referralController.getReferralStats);
router.get('/history', protect, referralController.getReferralHistory);
router.get('/code', protect, referralController.getReferralCode);
router.get('/link', protect, referralController.getReferralLink);  // ← NEW

// Public route
router.get('/validate/:code', referralController.validateReferralCode);

module.exports = router;