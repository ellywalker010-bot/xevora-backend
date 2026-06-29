const User = require('../models/User');

// @desc    Get referral stats
// @route   GET /api/referral/stats
// @access  Private
exports.getReferralStats = async (req, res) => {
    try {
        const userId = req.user.id;
        const stats = await User.getReferralStats(userId);
        const user = await User.findById(userId);

        res.status(200).json({
            success: true,
            data: {
                referralCode: user?.referral_code,
                totalReferrals: stats.totalReferrals,
                completedReferrals: stats.completedReferrals,
                pendingReferrals: stats.pendingReferrals,
                totalEarnings: stats.totalEarnings,
                rewardPerReferral: 1.00,
            }
        });
    } catch (error) {
        console.error('Get referral stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get referral stats'
        });
    }
};

// @desc    Get referral history
// @route   GET /api/referral/history
// @access  Private
exports.getReferralHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const history = await User.getReferralHistory(userId);

        res.status(200).json({
            success: true,
            data: { history }
        });
    } catch (error) {
        console.error('Get referral history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get referral history'
        });
    }
};

// @desc    Get referral code
// @route   GET /api/referral/code
// @access  Private
exports.getReferralCode = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        res.status(200).json({
            success: true,
            data: {
                referralCode: user?.referral_code,
            }
        });
    } catch (error) {
        console.error('Get referral code error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get referral code'
        });
    }
};

// @desc    Get referral link
// @route   GET /api/referral/link
// @access  Private
exports.getReferralLink = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // If user doesn't have a referral code, generate one
        let referralCode = user.referral_code;
        if (!referralCode) {
            referralCode = await User.generateReferralCode(user.name);
            await db.query(
                'UPDATE users SET referral_code = ? WHERE id = ?',
                [referralCode, user.id]
            );
        }

        const referralLink = `https://xevora.app/register?ref=${referralCode}`;

        res.status(200).json({
            success: true,
            data: {
                referralCode: referralCode,
                referralLink: referralLink,
                shareMessage: `🚀 Join XEVORA and start automated trading with AI!\n\nUse my referral code: ${referralCode}\nGet $1 bonus when you sign up!\n\nDownload: https://xevora.app/download`
            }
        });
    } catch (error) {
        console.error('Get referral link error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get referral link'
        });
    }
};

// @desc    Validate referral code
// @route   GET /api/referral/validate/:code
// @access  Public
exports.validateReferralCode = async (req, res) => {
    try {
        const { code } = req.params;
        
        if (!code) {
            return res.status(400).json({
                success: false,
                message: 'Referral code is required'
            });
        }

        const user = await User.findByReferralCode(code.toUpperCase());
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Invalid referral code'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                valid: true,
                referrerName: user.name,
                referralCode: user.referral_code,
            }
        });
    } catch (error) {
        console.error('Validate referral code error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to validate referral code'
        });
    }
};