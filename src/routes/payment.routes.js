const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth.middleware');

// Public routes
router.post('/ipn', paymentController.ipnHandler);
router.get('/callback', paymentController.callbackHandler);

// Protected routes
router.post('/initiate', protect, paymentController.initiatePayment);
router.post('/process', protect, paymentController.processPayment);
router.post('/withdraw', protect, paymentController.processWithdrawal);
router.get('/status/:orderTrackingId', protect, paymentController.getPaymentStatus);
router.get('/history', protect, paymentController.getPaymentHistory);
router.get('/wallet', protect, paymentController.getWalletBalance);

module.exports = router;