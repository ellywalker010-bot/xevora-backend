// @desc    Get wallet balance
// @route   GET /api/wallet/balance
// @access  Private
exports.getBalance = async (req, res) => {
    try {
        // Mock wallet data (will connect to real DB later)
        const wallet = {
            balance: 24500.00,
            equity: 25680.50,
            freeMargin: 18900.00,
            profitLoss: 1180.50,
            currency: 'USD',
            totalDeposited: 32000.00,
            totalWithdrawn: 7500.00,
            pendingDeposits: 500.00,
            pendingWithdrawals: 200.00
        };

        res.status(200).json({
            success: true,
            data: { wallet }
        });
    } catch (error) {
        console.error('Get balance error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get wallet balance'
        });
    }
};