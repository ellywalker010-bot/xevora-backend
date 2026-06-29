const User = require('../models/User');
const { updateProfileSchema } = require('../utils/validation');
const fs = require('fs');
const path = require('path');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { user }
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get profile'
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        const { name, email, phone, location, language, bio, website } = req.body;
        const updateData = {};

        if (name) updateData.name = name;
        if (phone) updateData.phone = phone;
        if (location) updateData.location = location;
        if (language) updateData.language = language;
        if (bio) updateData.bio = bio;
        if (website) updateData.website = website;

        if (email && email !== req.user.email) {
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already in use'
                });
            }
            updateData.email = email;
        }

        const user = await User.update(req.user.id, updateData);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: { user }
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile'
        });
    }
};

// @desc    Upload avatar
// @route   POST /api/users/avatar
// @access  Private
exports.uploadAvatar = async (req, res) => {
    try {
        const { avatar } = req.body;
        const userId = req.user.id;

        if (!avatar) {
            return res.status(400).json({
                success: false,
                message: 'Avatar data is required'
            });
        }

        // For data URLs, extract just the base64 part
        // The frontend sends: data:image/jpeg;base64,xxxxx
        let avatarUrl = avatar;
        
        // If it's a data URL, we'll store it as-is
        // But also check if it's too large (truncate if needed)
        if (avatar.startsWith('data:image')) {
            // Keep it as data URL - this works in React Native Image
            avatarUrl = avatar;
        }

        console.log('📸 Avatar data length:', avatarUrl.length);

        const user = await User.update(userId, { avatar: avatarUrl });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Avatar updated successfully',
            data: { user }
        });
    } catch (error) {
        console.error('Upload avatar error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload avatar'
        });
    }
};

// @desc    Delete avatar
// @route   DELETE /api/users/avatar
// @access  Private
exports.deleteAvatar = async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await User.update(userId, { avatar: null });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Avatar removed successfully',
            data: { user }
        });
    } catch (error) {
        console.error('Delete avatar error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to remove avatar'
        });
    }
};

// @desc    Delete user account
// @route   DELETE /api/users/delete
// @access  Private
exports.deleteAccount = async (req, res) => {
    try {
        const deleted = await User.delete(req.user.id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Account deleted successfully'
        });
    } catch (error) {
        console.error('Delete account error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete account'
        });
    }
};


