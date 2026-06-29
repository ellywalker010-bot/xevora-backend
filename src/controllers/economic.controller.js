const realtimeCalendarService = require('../services/realtime-calendar.service');

// @desc    Get real economic events
// @route   GET /api/economic/events
// @access  Public
exports.getEvents = async (req, res) => {
    try {
        const { impact, currency } = req.query;
        const events = await realtimeCalendarService.getEvents({ impact, currency });

        res.status(200).json({
            success: true,
            data: { 
                events,
                count: events.length,
                source: 'Twelve Data (REAL)',
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Get events error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch real economic events'
        });
    }
};

// @desc    Get high impact events
// @route   GET /api/economic/high-impact
// @access  Public
exports.getHighImpactEvents = async (req, res) => {
    try {
        const events = await realtimeCalendarService.getEvents({ impact: 'High' });

        res.status(200).json({
            success: true,
            data: { events }
        });
    } catch (error) {
        console.error('Get high impact events error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch high impact events'
        });
    }
};

// @desc    Get today's events
// @route   GET /api/economic/today
// @access  Public
exports.getTodayEvents = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const events = await realtimeCalendarService.getEvents({ date: today });

        res.status(200).json({
            success: true,
            data: { events }
        });
    } catch (error) {
        console.error('Get today events error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch today\'s events'
        });
    }
};

// @desc    Get events by impact
// @route   GET /api/economic/impact/:level
// @access  Public
exports.getEventsByImpact = async (req, res) => {
    try {
        const { level } = req.params;
        const events = await realtimeCalendarService.getEvents({ impact: level });

        res.status(200).json({
            success: true,
            data: { events }
        });
    } catch (error) {
        console.error('Get events by impact error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch economic events'
        });
    }
};