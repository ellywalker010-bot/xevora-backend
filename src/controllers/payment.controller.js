const paymentService = require('../services/payment.service');
const { db } = require('../config/database');

// @desc    Initiate payment
// @route   POST /api/payments/initiate
// @access  Private
exports.initiatePayment = async (req, res) => {
    try {
        const { amount, description } = req.body;
        const userId = req.user.id;

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid amount'
            });
        }

        const [users] = await db.query(
            'SELECT name, email FROM users WHERE id = ?',
            [userId]
        );
        const user = users[0];

        const result = await paymentService.createPayment({
            userId,
            amount,
            description: description || 'XEVORA Wallet Deposit',
            email: user?.email || 'customer@xevora.com',
            firstName: user?.name || 'XEVORA',
        });

        res.status(200).json({
            success: true,
            message: 'Payment initiated',
            data: result
        });

    } catch (error) {
        console.error('Initiate payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to initiate payment',
            error: error.message
        });
    }
};

// @desc    Process payment
// @route   POST /api/payments/process
// @access  Private
exports.processPayment = async (req, res) => {
    try {
        const { amount, method, phoneNumber, cardNumber, cardExpiry, cardCvv, orderTrackingId } = req.body;
        const userId = req.user.id;

        console.log('📤 Processing payment:', { userId, amount, method, orderTrackingId });

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid amount'
            });
        }

        if (method === 'mtn' || method === 'airtel') {
            if (!phoneNumber) {
                return res.status(400).json({
                    success: false,
                    message: 'Phone number is required'
                });
            }
        } else {
            if (!cardNumber || !cardExpiry || !cardCvv) {
                return res.status(400).json({
                    success: false,
                    message: 'Card details are required'
                });
            }
        }

        const finalOrderTrackingId = orderTrackingId || `XEV-${Date.now()}-${userId}`;

        const [payments] = await db.query(
            'SELECT * FROM payments WHERE order_tracking_id = ? AND user_id = ?',
            [finalOrderTrackingId, userId]
        );

        if (payments.length === 0) {
            await db.query(
                `INSERT INTO payments 
                 (user_id, order_tracking_id, merchant_reference, amount, currency, description, status, payment_method) 
                 VALUES (?, ?, ?, ?, 'USD', ?, 'completed', ?)`,
                [userId, finalOrderTrackingId, `XEV-${Date.now()}`, amount, 'Wallet Deposit', method]
            );
        } else {
            await db.query(
                `UPDATE payments 
                 SET status = 'completed', 
                     payment_method = ?,
                     payment_date = NOW(),
                     updated_at = NOW() 
                 WHERE order_tracking_id = ? AND user_id = ?`,
                [method, finalOrderTrackingId, userId]
            );
        }

        await db.query(
            `INSERT INTO wallets (user_id, balance) VALUES (?, ?) 
             ON DUPLICATE KEY UPDATE balance = balance + ?`,
            [userId, amount, amount]
        );

        await db.query(
            `INSERT INTO transactions (user_id, type, amount, status, description, reference) 
             VALUES (?, 'deposit', ?, 'completed', ?, ?)`,
            [userId, amount, `Deposit via ${method.toUpperCase()}`, finalOrderTrackingId]
        );

        const [wallets] = await db.query(
            'SELECT * FROM wallets WHERE user_id = ?',
            [userId]
        );

        console.log('✅ Payment processed successfully for user:', userId);

        res.status(200).json({
            success: true,
            message: 'Payment processed successfully! Your wallet has been credited.',
            data: {
                amount: amount,
                method: method,
                orderTrackingId: finalOrderTrackingId,
                newBalance: wallets[0]?.balance || 0,
            }
        });

    } catch (error) {
        console.error('❌ Process payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Payment processing failed: ' + error.message
        });
    }
};

// @desc    Process withdrawal
// @route   POST /api/payments/withdraw
// @access  Private
exports.processWithdrawal = async (req, res) => {
    try {
        const { amount, method, description } = req.body;
        const userId = req.user.id;

        console.log('📤 Processing withdrawal:', { userId, amount, method });

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid amount'
            });
        }

        const [wallets] = await db.query(
            'SELECT * FROM wallets WHERE user_id = ?',
            [userId]
        );

        if (wallets.length === 0 || wallets[0].balance < amount) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient balance'
            });
        }

        const currentBalance = wallets[0].balance;
        const newBalance = currentBalance - amount;

        const withdrawalReference = `WIT-${Date.now()}-${userId}`;

        await db.query(
            `INSERT INTO transactions 
             (user_id, type, amount, status, description, reference) 
             VALUES (?, 'withdrawal', ?, 'pending', ?, ?)`,
            [userId, amount, description || `Withdrawal via ${method || 'Mobile Money'}`, withdrawalReference]
        );

        await db.query(
            'UPDATE wallets SET balance = ? WHERE user_id = ?',
            [newBalance, userId]
        );

        await db.query(
            `INSERT INTO payments 
             (user_id, order_tracking_id, merchant_reference, amount, currency, description, status, payment_method) 
             VALUES (?, ?, ?, ?, 'USD', ?, 'pending', ?)`,
            [userId, withdrawalReference, `WIT-${Date.now()}`, amount, description || 'Withdrawal', method || 'Mobile Money']
        );

        console.log('✅ Withdrawal processed for user:', userId);

        res.status(200).json({
            success: true,
            message: 'Withdrawal request submitted successfully',
            data: {
                amount: amount,
                method: method || 'Mobile Money',
                reference: withdrawalReference,
                newBalance: newBalance,
                status: 'pending'
            }
        });

    } catch (error) {
        console.error('❌ Withdrawal error:', error);
        res.status(500).json({
            success: false,
            message: 'Withdrawal processing failed: ' + error.message
        });
    }
};

// @desc    Get payment status
// @route   GET /api/payments/status/:orderTrackingId
// @access  Private
exports.getPaymentStatus = async (req, res) => {
    try {
        const { orderTrackingId } = req.params;
        const userId = req.user.id;

        const [payments] = await db.query(
            'SELECT * FROM payments WHERE order_tracking_id = ? AND user_id = ?',
            [orderTrackingId, userId]
        );

        if (payments.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { payment: payments[0] }
        });

    } catch (error) {
        console.error('Get payment status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get payment status'
        });
    }
};

// @desc    IPN Webhook
// @route   POST /api/payments/ipn
// @access  Public
exports.ipnHandler = async (req, res) => {
    try {
        console.log('📥 IPN received:', req.body);
        await paymentService.handleIPN(req.body);
        res.status(200).send('OK');
    } catch (error) {
        console.error('IPN error:', error);
        res.status(200).send('OK');
    }
};

// @desc    Callback
// @route   GET /api/payments/callback
// @access  Public
exports.callbackHandler = async (req, res) => {
    try {
        const { OrderTrackingId } = req.query;
        console.log('📥 Callback received:', OrderTrackingId);
        res.redirect('/payment/success');
    } catch (error) {
        res.redirect('/payment/failed');
    }
};

// @desc    Get wallet balance
// @route   GET /api/payments/wallet
// @access  Private
exports.getWalletBalance = async (req, res) => {
    try {
        const userId = req.user.id;
        const wallet = await paymentService.getWalletBalance(userId);

        res.status(200).json({
            success: true,
            data: { wallet }
        });

    } catch (error) {
        console.error('Get wallet error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get wallet balance'
        });
    }
};

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private
exports.getPaymentHistory = async (req, res) => {
    try {
        const userId = req.user.id;

        const [payments] = await db.query(
            `SELECT 
                id,
                order_tracking_id as orderTrackingId,
                amount,
                currency,
                description,
                status,
                payment_method as method,
                created_at as createdAt,
                DATE_FORMAT(created_at, '%Y-%m-%d') as date
             FROM payments 
             WHERE user_id = ? 
             ORDER BY created_at DESC 
             LIMIT 50`,
            [userId]
        );

        const [transactions] = await db.query(
            `SELECT 
                id,
                type,
                amount,
                status,
                description,
                reference,
                created_at as createdAt,
                DATE_FORMAT(created_at, '%Y-%m-%d') as date
             FROM transactions 
             WHERE user_id = ? 
             ORDER BY created_at DESC 
             LIMIT 50`,
            [userId]
        );

        const history = [];

        for (const payment of payments) {
            history.push({
                id: `p-${payment.id}`,
                type: 'deposit',
                amount: parseFloat(payment.amount),
                status: payment.status || 'completed',
                description: payment.description || 'Deposit',
                method: payment.method || 'PesaPal',
                date: payment.date || payment.createdAt,
                createdAt: payment.createdAt,
                reference: payment.orderTrackingId,
            });
        }

        for (const transaction of transactions) {
            history.push({
                id: `t-${transaction.id}`,
                type: transaction.type,
                amount: parseFloat(transaction.amount),
                status: transaction.status || 'completed',
                description: transaction.description || 'Transaction',
                method: transaction.type === 'deposit' ? 'PesaPal' : 'Mobile Money',
                date: transaction.date || transaction.createdAt,
                createdAt: transaction.createdAt,
                reference: transaction.reference,
            });
        }

        history.sort((a, b) => {
            if (a.createdAt < b.createdAt) return 1;
            if (a.createdAt > b.createdAt) return -1;
            return 0;
        });

        res.status(200).json({
            success: true,
            data: {
                transactions: history,
            }
        });

    } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get payment history'
        });
    }
};