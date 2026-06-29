const eaExecutor = require('../services/ea-executor.service');
const Bot = require('../models/Bot');

// @desc    Start EA execution
// @route   POST /api/ea/start
// @access  Private (Admin only)
exports.startEA = async (req, res) => {
    try {
        await eaExecutor.start();
        res.status(200).json({
            success: true,
            message: 'EA Executor started successfully'
        });
    } catch (error) {
        console.error('Start EA error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to start EA Executor'
        });
    }
};

// @desc    Stop EA execution
// @route   POST /api/ea/stop
// @access  Private (Admin only)
exports.stopEA = async (req, res) => {
    try {
        eaExecutor.stop();
        res.status(200).json({
            success: true,
            message: 'EA Executor stopped successfully'
        });
    } catch (error) {
        console.error('Stop EA error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to stop EA Executor'
        });
    }
};

// @desc    Get EA status
// @route   GET /api/ea/status
// @access  Private
exports.getEAStatus = async (req, res) => {
    try {
        const userStatus = eaExecutor.getBotStatus(req.user.id);
        const allStatus = req.user.role === 'admin' ? eaExecutor.getActiveBotsStatus() : null;

        res.status(200).json({
            success: true,
            data: {
                user: userStatus,
                all: allStatus,
                running: eaExecutor.running,
            }
        });
    } catch (error) {
        console.error('Get EA status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get EA status'
        });
    }
};

// @desc    Manual trade trigger (for testing)
// @route   POST /api/ea/trigger
// @access  Private
exports.triggerTrade = async (req, res) => {
    try {
        const { symbol, action, lotSize } = req.body;
        
        // Check if user has active bot
        const userStatus = eaExecutor.getBotStatus(req.user.id);
        if (!userStatus.active) {
            return res.status(400).json({
                success: false,
                message: 'No active bot subscription found'
            });
        }

        // Execute trade manually
        // This would integrate with MT5 API
        res.status(200).json({
            success: true,
            message: 'Trade triggered',
            data: {
                symbol,
                action,
                lotSize,
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Trigger trade error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to trigger trade'
        });
    }
};

// @desc    Get trading logs for a user
// @route   GET /api/ea/logs
// @access  Private
exports.getLogs = async (req, res) => {
    try {
        const { db } = require('../config/database');
        const userId = req.user.id;
        
        const [logs] = await db.query(
            `SELECT * FROM trading_logs 
             WHERE user_id = ? 
             ORDER BY created_at DESC 
             LIMIT 50`,
            [userId]
        );

        res.status(200).json({
            success: true,
            data: { logs }
        });
    } catch (error) {
        console.error('Get logs error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get trading logs'
        });
    }
};