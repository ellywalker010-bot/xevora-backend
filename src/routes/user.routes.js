const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

// All routes are protected
router.use(protect);

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.post('/avatar', userController.uploadAvatar);
router.delete('/avatar', userController.deleteAvatar);
router.delete('/delete', userController.deleteAccount);

module.exports = router;
