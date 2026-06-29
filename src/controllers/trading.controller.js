// @desc    Get open trades
// @route   GET /api/trading/open-trades
// @access  Private
exports.getOpenTrades = async (req, res) => {
    try {
        // Mock trades data
        const trades = [
            {
                id: 1,
                pair: 'EUR/USD',
                type: 'BUY',
                profit: 245.00,
                time: '2h ago',
                lot: 1.2,
                entry: 1.0850,
                current: 1.0870,
                stopLoss: 1.0820,
                takeProfit: 1.0920
            },
            {
                id: 2,
                pair: 'GBP/USD',
                type: 'SELL',
                profit: -120.00,
                time: '4h ago',
                lot: 0.8,
                entry: 1.2650,
                current: 1.2630,
                stopLoss: 1.2680,
                takeProfit: 1.2580
            },
            {
                id: 3,
                pair: 'USD/JPY',
                type: 'BUY',
                profit: 89.75,
                time: '6h ago',
                lot: 1.0,
                entry: 149.50,
                current: 149.80,
                stopLoss: 149.00,
                takeProfit: 150.50
            }
        ];

        res.status(200).json({
            success: true,
            data: { trades }
        });
    } catch (error) {
        console.error('Get open trades error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get open trades'
        });
    }
};

// @desc    Get trading stats
// @route   GET /api/trading/stats
// @access  Private
exports.getStats = async (req, res) => {
    try {
        const stats = {
            winRate: 68,
            totalTrades: 156,
            totalProfit: 2845.50,
            avgProfit: 18.24,
            bestTrade: 425.00,
            worstTrade: -210.00
        };

        res.status(200).json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get trading stats'
        });
    }
};

// @desc    Get trading history
// @route   GET /api/trading/history
// @access  Private
exports.getHistory = async (req, res) => {
    try {
        const history = [
            {
                id: 1,
                pair: 'EUR/USD',
                type: 'BUY',
                profit: 245.50,
                time: '2024-01-15 14:30',
                status: 'Closed',
                lot: 1.2
            },
            {
                id: 2,
                pair: 'GBP/USD',
                type: 'SELL',
                profit: -120.00,
                time: '2024-01-15 13:15',
                status: 'Closed',
                lot: 0.8
            },
            {
                id: 3,
                pair: 'USD/JPY',
                type: 'BUY',
                profit: 89.75,
                time: '2024-01-15 11:45',
                status: 'Closed',
                lot: 1.0
            }
        ];

        res.status(200).json({
            success: true,
            data: { history }
        });
    } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get trading history'
        });
    }
};