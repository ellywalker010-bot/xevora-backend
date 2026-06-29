// @desc    Get signal of the day
// @route   GET /api/signals/daily
// @access  Private
exports.getDailySignal = async (req, res) => {
    try {
        const signal = {
            pair: 'EUR/USD',
            direction: 'BUY',
            entry: '1.0850',
            stopLoss: '1.0820',
            takeProfit: '1.0920',
            confidence: 78,
            reason: 'Strong bullish momentum with breaking resistance level',
            time: new Date().toISOString()
        };

        res.status(200).json({
            success: true,
            data: { signal }
        });
    } catch (error) {
        console.error('Get signal error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get signal of the day'
        });
    }
};