const Bot = require('../models/Bot');

// ================ USER ENDPOINTS ================

// @desc    Get all bots
// @route   GET /api/bots
// @access  Private
exports.getBots = async (req, res) => {
    try {
        const bots = await Bot.getAll();
        res.status(200).json({
            success: true,
            data: { bots }
        });
    } catch (error) {
        console.error('Get bots error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get bots'
        });
    }
};

// @desc    Get featured bots
// @route   GET /api/bots/featured
// @access  Private
exports.getFeaturedBots = async (req, res) => {
    try {
        const bots = await Bot.getFeatured();
        res.status(200).json({
            success: true,
            data: { bots }
        });
    } catch (error) {
        console.error('Get featured bots error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get featured bots'
        });
    }
};

// @desc    Get bot by ID
// @route   GET /api/bots/:id
// @access  Private
exports.getBotById = async (req, res) => {
    try {
        const bot = await Bot.getById(req.params.id);
        if (!bot) {
            return res.status(404).json({
                success: false,
                message: 'Bot not found'
            });
        }

        // Check if user is subscribed
        const subscription = await Bot.getUserSubscription(req.user.id, req.params.id);
        bot.is_subscribed = !!subscription;

        res.status(200).json({
            success: true,
            data: { bot }
        });
    } catch (error) {
        console.error('Get bot error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get bot'
        });
    }
};

// @desc    Subscribe to bot
// @route   POST /api/bots/:id/subscribe
// @access  Private
exports.subscribeToBot = async (req, res) => {
    try {
        const botId = req.params.id;
        const userId = req.user.id;
        const { paymentId } = req.body;

        // Check if bot exists
        const bot = await Bot.getById(botId);
        if (!bot) {
            return res.status(404).json({
                success: false,
                message: 'Bot not found'
            });
        }

        // Check if already subscribed
        const existingSub = await Bot.getUserSubscription(userId, botId);
        if (existingSub) {
            return res.status(400).json({
                success: false,
                message: 'You are already subscribed to this bot'
            });
        }

        // Create subscription
        const subscriptionId = await Bot.subscribeUser(userId, botId, paymentId || `PAY-${Date.now()}`, bot.price);

        res.status(200).json({
            success: true,
            message: 'Successfully subscribed to bot!',
            data: {
                subscriptionId,
                bot
            }
        });
    } catch (error) {
        console.error('Subscribe error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to subscribe to bot'
        });
    }
};

// @desc    Unsubscribe from bot
// @route   POST /api/bots/:id/unsubscribe
// @access  Private
exports.unsubscribeFromBot = async (req, res) => {
    try {
        const botId = req.params.id;
        const userId = req.user.id;

        const result = await Bot.unsubscribeUser(userId, botId);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'No active subscription found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Successfully unsubscribed from bot'
        });
    } catch (error) {
        console.error('Unsubscribe error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to unsubscribe from bot'
        });
    }
};

// @desc    Get user's active bots
// @route   GET /api/bots/my-bots
// @access  Private
exports.getMyBots = async (req, res) => {
    try {
        const bots = await Bot.getUserActiveBots(req.user.id);
        res.status(200).json({
            success: true,
            data: { bots }
        });
    } catch (error) {
        console.error('Get my bots error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get your bots'
        });
    }
};

// ================ ADMIN ENDPOINTS ================

// @desc    Create new bot (Admin)
// @route   POST /api/admin/bots
// @access  Private (Admin only)
exports.createBot = async (req, res) => {
    try {
        const {
            name, description, strategy, price,
            risk_level, pairs, performance_win_rate, performance_monthly_return
        } = req.body;

        // Validation
        if (!name || !description || !price) {
            return res.status(400).json({
                success: false,
                message: 'Name, description and price are required'
            });
        }

        const bot = await Bot.create({
            name, description, strategy, price,
            risk_level, pairs, performance_win_rate, performance_monthly_return
        });

        res.status(201).json({
            success: true,
            message: 'Bot created successfully',
            data: { bot }
        });
    } catch (error) {
        console.error('Create bot error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create bot'
        });
    }
};

// @desc    Update bot (Admin)
// @route   PUT /api/admin/bots/:id
// @access  Private (Admin only)
exports.updateBot = async (req, res) => {
    try {
        const botId = req.params.id;
        const bot = await Bot.getById(botId);
        if (!bot) {
            return res.status(404).json({
                success: false,
                message: 'Bot not found'
            });
        }

        const updatedBot = await Bot.update(botId, req.body);
        res.status(200).json({
            success: true,
            message: 'Bot updated successfully',
            data: { bot: updatedBot }
        });
    } catch (error) {
        console.error('Update bot error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update bot'
        });
    }
};

// @desc    Delete bot (Admin)
// @route   DELETE /api/admin/bots/:id
// @access  Private (Admin only)
exports.deleteBot = async (req, res) => {
    try {
        const botId = req.params.id;
        const result = await Bot.delete(botId);
        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'Bot not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Bot deleted successfully'
        });
    } catch (error) {
        console.error('Delete bot error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete bot'
        });
    }
};

// @desc    Get all subscriptions (Admin)
// @route   GET /api/admin/subscriptions
// @access  Private (Admin only)
exports.getAllSubscriptions = async (req, res) => {
    try {
        const subscriptions = await Bot.getAllSubscriptions();
        const stats = await Bot.getSubscriptionStats();

        res.status(200).json({
            success: true,
            data: {
                subscriptions,
                stats
            }
        });
    } catch (error) {
        console.error('Get subscriptions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get subscriptions'
        });
    }
};