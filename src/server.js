const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const { testConnection } = require('./config/database');
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const walletRoutes = require('./routes/wallet.routes');
const tradingRoutes = require('./routes/trading.routes');
const signalRoutes = require('./routes/signal.routes');
const botRoutes = require('./routes/bot.routes');
const adminRoutes = require('./routes/admin.routes');
const eaRoutes = require('./routes/ea.routes');
const paymentRoutes = require('./routes/payment.routes');
const testRoutes = require('./routes/test.routes');
const economicRoutes = require('./routes/economic.routes');
const referralRoutes = require('./routes/referral.routes');
const newsRoutes = require('./routes/news.routes');
const copyRoutes = require('./routes/copy.routes');  // ← ADD THIS


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
// app.use(express.json());
// Change to:
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Test database connection
testConnection();


// Add after database connection
const paymentService = require('./services/payment.service');

// Initialize PesaPal IPN on server start
const initPesaPal = async () => {
    try {
        await paymentService.initializeIPN();
        console.log('✅ PesaPal initialized successfully');
    } catch (error) {
        console.error('❌ PesaPal initialization failed:', error.message);
    }
};

// Call this after server starts
initPesaPal();


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/trading', tradingRoutes);
app.use('/api/signals', signalRoutes);
app.use('/api/bots', botRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ea', eaRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/test', testRoutes);
app.use('/api/economic', economicRoutes);
app.use('/api/referral', referralRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/copy', copyRoutes);  // ← ADD THIS

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'XEVORA API is running',
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: err.message
    });
});


// Add at the bottom before app.listen
const eaExecutor = require('./services/ea-executor.service');

// Auto-start EA executor when server starts
if (process.env.NODE_ENV === 'production') {
    eaExecutor.start();
} else {
    // In development, start with a delay (for testing)
    setTimeout(() => {
        eaExecutor.start();
    }, 3000);
}


app.listen(PORT, () => {
    console.log(`🚀 XEVORA Server running on port ${PORT}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;