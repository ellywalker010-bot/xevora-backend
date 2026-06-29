// // const express = require('express');
// // const router = express.Router();
// // const copyController = require('../controllers/copy.controller');
// // const { protect, restrictTo } = require('../middleware/auth.middleware');

// // // All routes require authentication
// // router.use(protect);

// // // ================ APPLICATION ROUTES ================
// // router.get('/application/fee', copyController.getApplicationFee);
// // router.get('/application/check', copyController.checkCanApply);
// // router.post('/application/submit', copyController.submitApplication);
// // router.get('/application/status', copyController.getApplicationStatus);

// // // ================ USER ROUTES ================
// // router.get('/providers', copyController.getProviders);
// // router.get('/top', copyController.getTopProviders);
// // router.get('/providers/:id', copyController.getProviderDetails);
// // router.post('/providers/:id/subscribe', copyController.subscribeToProvider);
// // router.post('/providers/:id/unsubscribe', copyController.unsubscribeFromProvider);
// // router.get('/my-subscriptions', copyController.getMySubscriptions);

// // // ================ ADMIN ROUTES ================
// // router.get('/admin/applications', restrictTo('admin'), copyController.getApplications);
// // router.post('/admin/applications/:id/approve', restrictTo('admin'), copyController.approveApplication);
// // router.post('/admin/applications/:id/reject', restrictTo('admin'), copyController.rejectApplication);
// // router.post('/admin/providers', restrictTo('admin'), copyController.createProvider);
// // router.put('/admin/providers/:id', restrictTo('admin'), copyController.updateProvider);
// // router.get('/admin/subscriptions', restrictTo('admin'), copyController.getAllSubscriptions);
// // // Admin routes - add these
// // router.post('/admin/traders/:id/disable', restrictTo('admin'), copyController.disableTrader);
// // router.post('/admin/traders/:id/enable', restrictTo('admin'), copyController.enableTrader);
// // router.get('/admin/traders/disabled', restrictTo('admin'), copyController.getDisabledTraders);


// // module.exports = router;


// const express = require('express');
// const router = express.Router();
// const copyController = require('../controllers/copy.controller');
// const { protect, restrictTo } = require('../middleware/auth.middleware');

// // All routes require authentication
// router.use(protect);

// // ================ APPLICATION ROUTES ================
// router.get('/application/fee', copyController.getApplicationFee);
// router.get('/application/check', copyController.checkCanApply);
// router.post('/application/submit', copyController.submitApplication);
// router.get('/application/status', copyController.getApplicationStatus);

// // ================ USER ROUTES ================
// router.get('/providers', copyController.getProviders);
// router.get('/top', copyController.getTopProviders);
// router.get('/providers/:id', copyController.getProviderDetails);
// router.post('/providers/:id/subscribe', copyController.subscribeToProvider);
// router.post('/providers/:id/unsubscribe', copyController.unsubscribeFromProvider);
// router.get('/my-subscriptions', copyController.getMySubscriptions);

// // ================ ADMIN ROUTES ================
// // Applications
// router.get('/admin/applications', restrictTo('admin'), copyController.getApplications);
// router.post('/admin/applications/:id/approve', restrictTo('admin'), copyController.approveApplication);
// router.post('/admin/applications/:id/reject', restrictTo('admin'), copyController.rejectApplication);

// // Traders management
// router.post('/admin/traders/:id/disable', restrictTo('admin'), copyController.disableTrader);
// router.post('/admin/traders/:id/enable', restrictTo('admin'), copyController.enableTrader);
// router.get('/admin/traders/disabled', restrictTo('admin'), copyController.getDisabledTraders);

// // Providers
// router.post('/admin/providers', restrictTo('admin'), copyController.createProvider);
// router.put('/admin/providers/:id', restrictTo('admin'), copyController.updateProvider);
// router.get('/admin/subscriptions', restrictTo('admin'), copyController.getAllSubscriptions);

// module.exports = router;


const express = require('express');
const router = express.Router();
const copyController = require('../controllers/copy.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(protect);

// ================ APPLICATION ROUTES ================
router.get('/application/fee', copyController.getApplicationFee);
router.get('/application/check', copyController.checkCanApply);
router.post('/application/submit', copyController.submitApplication);
router.get('/application/status', copyController.getApplicationStatus);

// ================ USER ROUTES ================
router.get('/providers', copyController.getProviders);
router.get('/top', copyController.getTopProviders);
router.get('/providers/:id', copyController.getProviderDetails);
router.post('/providers/:id/subscribe', copyController.subscribeToProvider);
router.post('/providers/:id/unsubscribe', copyController.unsubscribeFromProvider);
router.get('/my-subscriptions', copyController.getMySubscriptions);

// ================ ADMIN ROUTES ================
// Applications
router.get('/admin/applications', restrictTo('admin'), copyController.getApplications);
router.post('/admin/applications/:id/approve', restrictTo('admin'), copyController.approveApplication);
router.post('/admin/applications/:id/reject', restrictTo('admin'), copyController.rejectApplication);

// Traders management
router.post('/admin/traders/:id/disable', restrictTo('admin'), copyController.disableTrader);
router.post('/admin/traders/:id/enable', restrictTo('admin'), copyController.enableTrader);
router.get('/admin/traders/disabled', restrictTo('admin'), copyController.getDisabledTraders);

// Providers
router.post('/admin/providers', restrictTo('admin'), copyController.createProvider);
router.put('/admin/providers/:id', restrictTo('admin'), copyController.updateProvider);
router.get('/admin/subscriptions', restrictTo('admin'), copyController.getAllSubscriptions);

module.exports = router;