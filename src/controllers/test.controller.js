const paymentService = require('../services/payment.service');

// @desc    Test PesaPal connection
// @route   GET /api/test/pesapal
// @access  Public
exports.testPesaPal = async (req, res) => {
    try {
        // Try to register IPN as a test
        const ipnId = await paymentService.initializeIPN();
        
        res.status(200).json({
            success: true,
            message: 'PesaPal connection successful!',
            data: {
                ipnId,
                environment: process.env.PESAPAL_ENVIRONMENT,
                consumerKeyPrefix: process.env.PESAPAL_CONSUMER_KEY?.substring(0, 10) + '...',
            }
        });
    } catch (error) {
        console.error('PesaPal test failed:', error.message);
        res.status(500).json({
            success: false,
            message: 'PesaPal connection failed',
            error: error.message,
            details: error.response?.data || error.stack,
        });
    }
};