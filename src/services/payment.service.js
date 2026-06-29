const { Pesapal } = require('pesapal-v3-node');
const config = require('../config/pesapal');
const { db } = require('../config/database');

class PaymentService {
    constructor() {
        console.log('🔑 PesaPal Config:', {
            environment: config.environment || 'sandbox',
            hasKey: !!config.consumerKey,
            hasSecret: !!config.consumerSecret,
            ipnUrl: config.ipnUrl,
        });

        try {
            this.pesapal = new Pesapal({
                consumerKey: config.consumerKey,
                consumerSecret: config.consumerSecret,
                environment: config.environment || 'sandbox',
                retries: 3,
                timeoutMs: 30000,
            });
            console.log('✅ PesaPal initialized');
        } catch (error) {
            console.error('❌ PesaPal init error:', error.message);
        }
        this.ipnId = null;
        this.ipnRegistered = false;
    }

    async initializeIPN() {
        if (this.ipnRegistered) {
            return this.ipnId;
        }

        try {
            const ipn = await this.pesapal.ipn.registerIPNUrl({
                url: config.ipnUrl,
                ipn_notification_type: 'POST'
            });
            
            this.ipnId = ipn.ipn_id;
            this.ipnRegistered = true;
            console.log('✅ IPN registered:', this.ipnId);
            return this.ipnId;
        } catch (error) {
            console.error('❌ IPN registration failed:', error.message);
            return null;
        }
    }

    async createPayment(orderData) {
        try {
            const { userId, amount, description, email, firstName, lastName } = orderData;

            console.log('📤 Creating payment:', { userId, amount });

            if (!this.ipnId) {
                await this.initializeIPN();
            }

            const merchantReference = `XEV-${Date.now()}-${userId}`;

            const order = await this.pesapal.orders.submitOrder({
                id: merchantReference,
                currency: config.currency || 'USD',
                amount: parseFloat(amount),
                description: description || 'XEVORA Wallet Deposit',
                callback_url: config.callbackUrl,
                notification_id: this.ipnId,
                billing_address: {
                    email_address: email || 'customer@xevora.com',
                    phone_number: '0000000000',
                    first_name: firstName || 'XEVORA',
                    last_name: lastName || 'User',
                },
            });

            console.log('✅ Order created:', order.order_tracking_id);

            await this.savePaymentRecord({
                userId,
                orderTrackingId: order.order_tracking_id,
                merchantReference,
                amount: parseFloat(amount),
                currency: config.currency || 'USD',
                description: description || 'XEVORA Wallet Deposit',
                status: 'pending',
                redirectUrl: order.redirect_url,
            });

            return {
                success: true,
                redirectUrl: order.redirect_url,
                orderTrackingId: order.order_tracking_id,
            };

        } catch (error) {
            console.error('❌ Payment failed:', error.message);
            throw new Error(`Payment failed: ${error.message}`);
        }
    }

    async savePaymentRecord(data) {
        try {
            const {
                userId,
                orderTrackingId,
                merchantReference,
                amount,
                currency,
                description,
                status,
                redirectUrl,
            } = data;

            if (!orderTrackingId) {
                throw new Error('orderTrackingId is required');
            }

            await db.query(
                `INSERT INTO payments 
                 (user_id, order_tracking_id, merchant_reference, amount, currency, description, status, redirect_url) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [userId, orderTrackingId, merchantReference, amount, currency, description, status, redirectUrl]
            );
            console.log('✅ Payment record saved:', orderTrackingId);
        } catch (error) {
            console.error('❌ Failed to save payment record:', error.message);
            throw error;
        }
    }

    async getTransactionStatus(orderTrackingId) {
        try {
            console.log('📊 Checking status:', orderTrackingId);
            const status = await this.pesapal.orders.getStatus(orderTrackingId);
            
            await db.query(
                `UPDATE payments 
                 SET status = ?, payment_status_description = ?, updated_at = NOW() 
                 WHERE order_tracking_id = ?`,
                [status.status, status.payment_status_description || status.status, orderTrackingId]
            );

            return status;
        } catch (error) {
            console.error('❌ Status check failed:', error.message);
            throw error;
        }
    }

    async handleIPN(payload) {
        try {
            const orderTrackingId = payload.OrderTrackingId || payload.order_tracking_id;
            
            console.log('📥 IPN received:', orderTrackingId);

            if (!orderTrackingId) {
                return { success: false };
            }

            const status = await this.getTransactionStatus(orderTrackingId);

            if (status.status === 'COMPLETED') {
                await this.processSuccessfulPayment(orderTrackingId, status);
            }

            return { success: true };
        } catch (error) {
            console.error('❌ IPN error:', error.message);
            return { success: true };
        }
    }

    async processSuccessfulPayment(orderTrackingId, status) {
        try {
            const [payments] = await db.query(
                'SELECT * FROM payments WHERE order_tracking_id = ?',
                [orderTrackingId]
            );

            if (payments.length === 0) {
                console.log('⚠️ Payment not found:', orderTrackingId);
                return;
            }

            const payment = payments[0];
            const userId = payment.user_id;
            const amount = payment.amount;

            const [existing] = await db.query(
                'SELECT * FROM transactions WHERE reference = ? AND type = "deposit"',
                [orderTrackingId]
            );

            if (existing.length > 0) {
                console.log('⚠️ Payment already processed');
                return;
            }

            await db.query(
                `INSERT INTO wallets (user_id, balance) VALUES (?, ?) 
                 ON DUPLICATE KEY UPDATE balance = balance + ?`,
                [userId, amount, amount]
            );

            await db.query(
                `INSERT INTO transactions (user_id, type, amount, status, description, reference) 
                 VALUES (?, 'deposit', ?, 'completed', ?, ?)`,
                [userId, amount, 'Deposit via PesaPal', orderTrackingId]
            );

            await db.query(
                `UPDATE payments 
                 SET status = 'completed', payment_date = NOW(), updated_at = NOW() 
                 WHERE order_tracking_id = ?`,
                [orderTrackingId]
            );

            console.log('✅ Payment processed for user:', userId);

        } catch (error) {
            console.error('❌ Process payment error:', error.message);
        }
    }

    async getWalletBalance(userId) {
        try {
            const [wallets] = await db.query(
                'SELECT * FROM wallets WHERE user_id = ?',
                [userId]
            );

            if (wallets.length === 0) {
                await db.query(
                    'INSERT INTO wallets (user_id, balance) VALUES (?, 0)',
                    [userId]
                );
                return { balance: 0, user_id: userId };
            }

            return wallets[0];
        } catch (error) {
            console.error('❌ Get wallet error:', error.message);
            return { balance: 0, user_id: userId };
        }
    }

    async getPaymentHistory(userId, limit = 50, offset = 0) {
        try {
            const [payments] = await db.query(
                `SELECT * FROM payments 
                 WHERE user_id = ? 
                 ORDER BY created_at DESC 
                 LIMIT ? OFFSET ?`,
                [userId, limit, offset]
            );

            const [transactions] = await db.query(
                `SELECT * FROM transactions 
                 WHERE user_id = ? 
                 ORDER BY created_at DESC 
                 LIMIT ? OFFSET ?`,
                [userId, limit, offset]
            );

            return { 
                payments: payments || [], 
                transactions: transactions || [] 
            };
        } catch (error) {
            console.error('❌ Get history error:', error.message);
            return { payments: [], transactions: [] };
        }
    }
}

module.exports = new PaymentService();