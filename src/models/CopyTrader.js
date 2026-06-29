// const { db } = require('../config/database');

// class CopyTrader {
//     // ================ PROVIDER METHODS ================

//     // Get all active signal providers
//     static async getAllProviders() {
//         const [rows] = await db.query(
//             `SELECT * FROM copy_traders WHERE is_active = TRUE ORDER BY total_profit DESC LIMIT 20`
//         );
//         return rows;
//     }

//     // Get top providers
//     static async getTopProviders(limit = 10) {
//         const [rows] = await db.query(
//             `SELECT * FROM copy_traders WHERE is_active = TRUE 
//              ORDER BY (total_profit / total_trades) DESC, total_followers DESC 
//              LIMIT ?`,
//             [limit]
//         );
//         return rows;
//     }

//     // Get provider by ID
//     static async getProviderById(id) {
//         const [rows] = await db.query(
//             'SELECT * FROM copy_traders WHERE id = ?',
//             [id]
//         );
//         return rows[0] || null;
//     }

//     // Create a new signal provider
//     static async createProvider(data) {
//         const { 
//             user_id, display_name, bio, strategy, 
//             min_investment, fee_percentage, risk_level,
//             trading_pairs, performance_win_rate, total_profit, total_trades, total_followers
//         } = data;

//         const [result] = await db.query(
//             `INSERT INTO copy_traders 
//              (user_id, display_name, bio, strategy, min_investment, fee_percentage, 
//               risk_level, trading_pairs, performance_win_rate, total_profit, total_trades, total_followers)
//              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//             [user_id, display_name, bio, strategy, min_investment, fee_percentage,
//              risk_level, trading_pairs, performance_win_rate || 0, total_profit || 0, total_trades || 0, total_followers || 0]
//         );

//         return await this.getProviderById(result.insertId);
//     }

//     // Update provider stats
//     static async updateProviderStats(id, stats) {
//         const { performance_win_rate, total_profit, total_trades, total_followers } = stats;

//         await db.query(
//             `UPDATE copy_traders 
//              SET performance_win_rate = ?, total_profit = ?, total_trades = ?, total_followers = ?, updated_at = NOW()
//              WHERE id = ?`,
//             [performance_win_rate, total_profit, total_trades, total_followers, id]
//         );

//         return await this.getProviderById(id);
//     }

//     // ================ SUBSCRIPTION METHODS ================

//     // Subscribe a user to a provider
//     static async subscribeUser(userId, providerId, amount) {
//         // Check if already subscribed
//         const [existing] = await db.query(
//             `SELECT * FROM copy_subscriptions WHERE user_id = ? AND provider_id = ? AND status = 'active'`,
//             [userId, providerId]
//         );

//         if (existing.length > 0) {
//             return existing[0];
//         }

//         const [result] = await db.query(
//             `INSERT INTO copy_subscriptions (user_id, provider_id, amount, status, start_date)
//              VALUES (?, ?, ?, 'active', NOW())`,
//             [userId, providerId, amount || 0]
//         );

//         // Update provider follower count
//         await db.query(
//             `UPDATE copy_traders SET total_followers = total_followers + 1 WHERE id = ?`,
//             [providerId]
//         );

//         return result.insertId;
//     }

//     // Unsubscribe user from provider
//     static async unsubscribeUser(userId, providerId) {
//         const [result] = await db.query(
//             `UPDATE copy_subscriptions 
//              SET status = 'inactive', end_date = NOW() 
//              WHERE user_id = ? AND provider_id = ? AND status = 'active'`,
//             [userId, providerId]
//         );

//         if (result.affectedRows > 0) {
//             await db.query(
//                 `UPDATE copy_traders SET total_followers = total_followers - 1 WHERE id = ?`,
//                 [providerId]
//             );
//         }

//         return result.affectedRows > 0;
//     }

//     // Get user's active subscriptions
//     static async getUserSubscriptions(userId) {
//         const [rows] = await db.query(
//             `SELECT s.*, p.display_name, p.strategy, p.performance_win_rate, p.total_profit
//              FROM copy_subscriptions s
//              JOIN copy_traders p ON s.provider_id = p.id
//              WHERE s.user_id = ? AND s.status = 'active'`,
//             [userId]
//         );
//         return rows;
//     }

//     // Check if user is subscribed to provider
//     static async isSubscribed(userId, providerId) {
//         const [rows] = await db.query(
//             `SELECT * FROM copy_subscriptions 
//              WHERE user_id = ? AND provider_id = ? AND status = 'active'`,
//             [userId, providerId]
//         );
//         return rows.length > 0;
//     }

//     // Get provider stats for a user
//     static async getProviderStats(providerId) {
//         const [rows] = await db.query(
//             `SELECT 
//                 COUNT(*) as total_followers,
//                 AVG(performance_win_rate) as avg_win_rate,
//                 SUM(total_profit) as total_profit_all
//              FROM copy_traders 
//              WHERE id = ?`,
//             [providerId]
//         );
//         return rows[0] || { total_followers: 0, avg_win_rate: 0, total_profit_all: 0 };
//     }

//     // Get recent trades from a provider
//     static async getProviderTrades(providerId, limit = 10) {
//         const [rows] = await db.query(
//             `SELECT * FROM copy_trades 
//              WHERE provider_id = ? 
//              ORDER BY created_at DESC 
//              LIMIT ?`,
//             [providerId, limit]
//         );
//         return rows;
//     }

//     // Record a trade from provider (to be copied)
//     static async recordProviderTrade(providerId, tradeData) {
//         const { pair, type, entry_price, stop_loss, take_profit, lot_size, profit } = tradeData;

//         const [result] = await db.query(
//             `INSERT INTO copy_trades 
//              (provider_id, pair, type, entry_price, stop_loss, take_profit, lot_size, profit)
//              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
//             [providerId, pair, type, entry_price, stop_loss, take_profit, lot_size, profit || 0]
//         );

//         return result.insertId;
//     }

//     // Get all copy subscriptions for admin
//     static async getAllSubscriptions() {
//         const [rows] = await db.query(
//             `SELECT s.*, u.name as user_name, p.display_name as provider_name
//              FROM copy_subscriptions s
//              JOIN users u ON s.user_id = u.id
//              JOIN copy_traders p ON s.provider_id = p.id
//              ORDER BY s.created_at DESC`
//         );
//         return rows;
//     }

//     // ================ APPLICATION METHODS ================

//     // Get all applications (admin)
//     static async getApplications(status = 'pending') {
//         const [rows] = await db.query(
//             `SELECT a.*, u.name as user_name, u.email as user_email 
//              FROM trader_applications a
//              JOIN users u ON a.user_id = u.id
//              WHERE a.application_status = ?
//              ORDER BY a.created_at DESC`,
//             [status]
//         );
//         return rows;
//     }

//     // Get user's application
//     static async getUserApplication(userId) {
//         const [rows] = await db.query(
//             `SELECT * FROM trader_applications 
//              WHERE user_id = ? 
//              ORDER BY created_at DESC LIMIT 1`,
//             [userId]
//         );
//         return rows[0] || null;
//     }

//     // Submit application
//     static async submitApplication(data) {
//         const {
//             user_id, display_name, bio, strategy, trading_pairs,
//             experience_years, platform, fee_percentage, min_investment,
//             risk_level, application_fee, payment_id
//         } = data;

//         const [result] = await db.query(
//             `INSERT INTO trader_applications 
//              (user_id, display_name, bio, strategy, trading_pairs,
//               experience_years, platform, fee_percentage, min_investment,
//               risk_level, application_fee, payment_id, fee_paid, application_status)
//              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, 'pending')`,
//             [user_id, display_name, bio, strategy, trading_pairs,
//              experience_years, platform, fee_percentage, min_investment,
//              risk_level, application_fee, payment_id]
//         );

//         return result.insertId;
//     }

//     // Approve application (admin)
//     static async approveApplication(applicationId, adminId) {
//         // Get application
//         const [apps] = await db.query(
//             'SELECT * FROM trader_applications WHERE id = ?',
//             [applicationId]
//         );
        
//         if (apps.length === 0) return null;
//         const app = apps[0];

//         // Update application status
//         await db.query(
//             `UPDATE trader_applications 
//              SET application_status = 'approved', reviewed_by = ?, reviewed_at = NOW()
//              WHERE id = ?`,
//             [adminId, applicationId]
//         );

//         // Create trader profile
//         const [result] = await db.query(
//             `INSERT INTO copy_traders 
//              (user_id, display_name, bio, strategy, trading_pairs,
//               fee_percentage, min_investment, risk_level,
//               performance_win_rate, total_profit, total_trades, total_followers, is_active)
//              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, TRUE)`,
//             [app.user_id, app.display_name, app.bio, app.strategy, app.trading_pairs,
//              app.fee_percentage, app.min_investment, app.risk_level]
//         );

//         return result.insertId;
//     }

//     // Reject application (admin)
//     static async rejectApplication(applicationId, adminId, reason) {
//         await db.query(
//             `UPDATE trader_applications 
//              SET application_status = 'rejected', 
//                  reviewed_by = ?, 
//                  reviewed_at = NOW(),
//                  rejection_reason = ?
//              WHERE id = ?`,
//             [adminId, reason, applicationId]
//         );
//         return true;
//     }

//     // Get application fee
//     static async getApplicationFee() {
//         const [rows] = await db.query(
//             "SELECT '50.00' as fee"
//         );
//         return parseFloat(rows[0].fee);
//     }

//     // Check if user can apply
//     static async canApply(userId) {
//         const [existing] = await db.query(
//             `SELECT * FROM trader_applications 
//              WHERE user_id = ? AND application_status = 'pending'`,
//             [userId]
//         );
        
//         const [trader] = await db.query(
//             `SELECT * FROM copy_traders WHERE user_id = ?`,
//             [userId]
//         );

//         if (existing.length > 0) return { canApply: false, reason: 'Application already pending' };
//         if (trader.length > 0) return { canApply: false, reason: 'Already a signal provider' };
        
//         return { canApply: true, reason: null };
//     }

//     // ================ ADMIN METHODS (Add to existing model) ================

// // Disable/revoke a trader (admin)
// static async disableTrader(traderId, reason) {
//     // Check if trader exists
//     const trader = await this.getProviderById(traderId);
//     if (!trader) return null;

//     // Update trader status
//     await db.query(
//         `UPDATE copy_traders 
//          SET is_active = FALSE, 
//              disabled_reason = ?,
//              disabled_at = NOW(),
//              updated_at = NOW()
//          WHERE id = ?`,
//         [reason, traderId]
//     );

//     // Update all active subscriptions to inactive
//     await db.query(
//         `UPDATE copy_subscriptions 
//          SET status = 'inactive', 
//              end_date = NOW(),
//              updated_at = NOW()
//          WHERE provider_id = ? AND status = 'active'`,
//         [traderId]
//     );

//     return await this.getProviderById(traderId);
// }

// // Re-enable a trader (admin)
// static async enableTrader(traderId) {
//     await db.query(
//         `UPDATE copy_traders 
//          SET is_active = TRUE, 
//              disabled_reason = NULL,
//              disabled_at = NULL,
//              updated_at = NOW()
//          WHERE id = ?`,
//         [traderId]
//     );
//     return await this.getProviderById(traderId);
// }

// // Get disabled traders
// static async getDisabledTraders() {
//     const [rows] = await db.query(
//         `SELECT * FROM copy_traders WHERE is_active = FALSE`
//     );
//     return rows;
// }
// }

// module.exports = CopyTrader;



const { db } = require('../config/database');

class CopyTrader {
    // ================ PROVIDER METHODS ================

    // Get all active signal providers
    static async getAllProviders() {
        const [rows] = await db.query(
            `SELECT * FROM copy_traders WHERE is_active = TRUE ORDER BY total_profit DESC LIMIT 20`
        );
        return rows;
    }

    // Get top providers
    static async getTopProviders(limit = 10) {
        const [rows] = await db.query(
            `SELECT * FROM copy_traders WHERE is_active = TRUE 
             ORDER BY (total_profit / total_trades) DESC, total_followers DESC 
             LIMIT ?`,
            [limit]
        );
        return rows;
    }

    // Get provider by ID
    static async getProviderById(id) {
        const [rows] = await db.query(
            'SELECT * FROM copy_traders WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    }

    // Get trader by user ID
    static async getTraderByUserId(userId) {
        const [rows] = await db.query(
            'SELECT * FROM copy_traders WHERE user_id = ?',
            [userId]
        );
        return rows[0] || null;
    }

    // Create a new signal provider
    static async createProvider(data) {
        const { 
            user_id, display_name, bio, strategy, 
            min_investment, fee_percentage, risk_level,
            trading_pairs, performance_win_rate, total_profit, total_trades, total_followers
        } = data;

        const [result] = await db.query(
            `INSERT INTO copy_traders 
             (user_id, display_name, bio, strategy, min_investment, fee_percentage, 
              risk_level, trading_pairs, performance_win_rate, total_profit, total_trades, total_followers)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_id, display_name, bio, strategy, min_investment, fee_percentage,
             risk_level, trading_pairs, performance_win_rate || 0, total_profit || 0, total_trades || 0, total_followers || 0]
        );

        return await this.getProviderById(result.insertId);
    }

    // Update provider stats
    static async updateProviderStats(id, stats) {
        const { performance_win_rate, total_profit, total_trades, total_followers } = stats;

        await db.query(
            `UPDATE copy_traders 
             SET performance_win_rate = ?, total_profit = ?, total_trades = ?, total_followers = ?, updated_at = NOW()
             WHERE id = ?`,
            [performance_win_rate, total_profit, total_trades, total_followers, id]
        );

        return await this.getProviderById(id);
    }

    // ================ SUBSCRIPTION METHODS ================

    // Subscribe a user to a provider
    static async subscribeUser(userId, providerId, amount) {
        const [existing] = await db.query(
            `SELECT * FROM copy_subscriptions WHERE user_id = ? AND provider_id = ? AND status = 'active'`,
            [userId, providerId]
        );

        if (existing.length > 0) {
            return existing[0];
        }

        const [result] = await db.query(
            `INSERT INTO copy_subscriptions (user_id, provider_id, amount, status, start_date)
             VALUES (?, ?, ?, 'active', NOW())`,
            [userId, providerId, amount || 0]
        );

        await db.query(
            `UPDATE copy_traders SET total_followers = total_followers + 1 WHERE id = ?`,
            [providerId]
        );

        return result.insertId;
    }

    // Unsubscribe user from provider
    static async unsubscribeUser(userId, providerId) {
        const [result] = await db.query(
            `UPDATE copy_subscriptions 
             SET status = 'inactive', end_date = NOW() 
             WHERE user_id = ? AND provider_id = ? AND status = 'active'`,
            [userId, providerId]
        );

        if (result.affectedRows > 0) {
            await db.query(
                `UPDATE copy_traders SET total_followers = total_followers - 1 WHERE id = ?`,
                [providerId]
            );
        }

        return result.affectedRows > 0;
    }

    // Get user's active subscriptions
    static async getUserSubscriptions(userId) {
        const [rows] = await db.query(
            `SELECT s.*, p.display_name, p.strategy, p.performance_win_rate, p.total_profit
             FROM copy_subscriptions s
             JOIN copy_traders p ON s.provider_id = p.id
             WHERE s.user_id = ? AND s.status = 'active'`,
            [userId]
        );
        return rows;
    }

    // Check if user is subscribed to provider
    static async isSubscribed(userId, providerId) {
        const [rows] = await db.query(
            `SELECT * FROM copy_subscriptions 
             WHERE user_id = ? AND provider_id = ? AND status = 'active'`,
            [userId, providerId]
        );
        return rows.length > 0;
    }

    // Get provider stats
    static async getProviderStats(providerId) {
        const [rows] = await db.query(
            `SELECT 
                COUNT(*) as total_followers,
                AVG(performance_win_rate) as avg_win_rate,
                SUM(total_profit) as total_profit_all
             FROM copy_traders 
             WHERE id = ?`,
            [providerId]
        );
        return rows[0] || { total_followers: 0, avg_win_rate: 0, total_profit_all: 0 };
    }

    // Get recent trades from a provider
    static async getProviderTrades(providerId, limit = 10) {
        const [rows] = await db.query(
            `SELECT * FROM copy_trades 
             WHERE provider_id = ? 
             ORDER BY created_at DESC 
             LIMIT ?`,
            [providerId, limit]
        );
        return rows;
    }

    // Record a trade from provider
    static async recordProviderTrade(providerId, tradeData) {
        const { pair, type, entry_price, stop_loss, take_profit, lot_size, profit } = tradeData;

        const [result] = await db.query(
            `INSERT INTO copy_trades 
             (provider_id, pair, type, entry_price, stop_loss, take_profit, lot_size, profit)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [providerId, pair, type, entry_price, stop_loss, take_profit, lot_size, profit || 0]
        );

        return result.insertId;
    }

    // Get all copy subscriptions for admin
    static async getAllSubscriptions() {
        const [rows] = await db.query(
            `SELECT s.*, u.name as user_name, p.display_name as provider_name
             FROM copy_subscriptions s
             JOIN users u ON s.user_id = u.id
             JOIN copy_traders p ON s.provider_id = p.id
             ORDER BY s.created_at DESC`
        );
        return rows;
    }

    // ================ APPLICATION METHODS ================

    // Get all applications (admin)
    static async getApplications(status = 'pending') {
        const [rows] = await db.query(
            `SELECT a.*, u.name as user_name, u.email as user_email 
             FROM trader_applications a
             JOIN users u ON a.user_id = u.id
             WHERE a.application_status = ?
             ORDER BY a.created_at DESC`,
            [status]
        );
        return rows;
    }

    // Get user's application
    static async getUserApplication(userId) {
        const [rows] = await db.query(
            `SELECT * FROM trader_applications 
             WHERE user_id = ? 
             ORDER BY created_at DESC LIMIT 1`,
            [userId]
        );
        return rows[0] || null;
    }

    // Submit application
    static async submitApplication(data) {
        const {
            user_id, display_name, bio, strategy, trading_pairs,
            experience_years, platform, fee_percentage, min_investment,
            risk_level, application_fee, payment_id
        } = data;

        const [result] = await db.query(
            `INSERT INTO trader_applications 
             (user_id, display_name, bio, strategy, trading_pairs,
              experience_years, platform, fee_percentage, min_investment,
              risk_level, application_fee, payment_id, fee_paid, application_status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, 'pending')`,
            [user_id, display_name, bio, strategy, trading_pairs,
             experience_years, platform, fee_percentage, min_investment,
             risk_level, application_fee, payment_id]
        );

        return result.insertId;
    }

    // Approve application (admin)
    static async approveApplication(applicationId, adminId) {
        const [apps] = await db.query(
            'SELECT * FROM trader_applications WHERE id = ?',
            [applicationId]
        );
        
        if (apps.length === 0) return null;
        const app = apps[0];

        await db.query(
            `UPDATE trader_applications 
             SET application_status = 'approved', reviewed_by = ?, reviewed_at = NOW()
             WHERE id = ?`,
            [adminId, applicationId]
        );

        const [result] = await db.query(
            `INSERT INTO copy_traders 
             (user_id, display_name, bio, strategy, trading_pairs,
              fee_percentage, min_investment, risk_level,
              performance_win_rate, total_profit, total_trades, total_followers, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, TRUE)`,
            [app.user_id, app.display_name, app.bio, app.strategy, app.trading_pairs,
             app.fee_percentage, app.min_investment, app.risk_level]
        );

        return result.insertId;
    }

    // Reject application (admin)
    static async rejectApplication(applicationId, adminId, reason) {
        await db.query(
            `UPDATE trader_applications 
             SET application_status = 'rejected', 
                 reviewed_by = ?, 
                 reviewed_at = NOW(),
                 rejection_reason = ?
             WHERE id = ?`,
            [adminId, reason, applicationId]
        );
        return true;
    }

    // Get application fee
    static async getApplicationFee() {
        const [rows] = await db.query(
            "SELECT '50.00' as fee"
        );
        return parseFloat(rows[0].fee);
    }

    // Check if user can apply
    static async canApply(userId) {
        const [existing] = await db.query(
            `SELECT * FROM trader_applications 
             WHERE user_id = ? AND application_status = 'pending'`,
            [userId]
        );
        
        const [trader] = await db.query(
            `SELECT * FROM copy_traders WHERE user_id = ?`,
            [userId]
        );

        if (existing.length > 0) return { canApply: false, reason: 'Application already pending' };
        if (trader.length > 0) return { canApply: false, reason: 'Already a signal provider' };
        
        return { canApply: true, reason: null };
    }

    // ================ ADMIN TRADER MANAGEMENT ================

    // Disable/revoke a trader
    static async disableTrader(traderId, reason) {
        const trader = await this.getProviderById(traderId);
        if (!trader) return null;

        await db.query(
            `UPDATE copy_traders 
             SET is_active = FALSE, 
                 disabled_reason = ?,
                 disabled_at = NOW(),
                 updated_at = NOW()
             WHERE id = ?`,
            [reason, traderId]
        );

        await db.query(
            `UPDATE copy_subscriptions 
             SET status = 'inactive', 
                 end_date = NOW(),
                 updated_at = NOW()
             WHERE provider_id = ? AND status = 'active'`,
            [traderId]
        );

        return await this.getProviderById(traderId);
    }

    // Enable a trader
    static async enableTrader(traderId) {
        await db.query(
            `UPDATE copy_traders 
             SET is_active = TRUE, 
                 disabled_reason = NULL,
                 disabled_at = NULL,
                 updated_at = NOW()
             WHERE id = ?`,
            [traderId]
        );
        return await this.getProviderById(traderId);
    }

    // Get disabled traders
    static async getDisabledTraders() {
        const [rows] = await db.query(
            `SELECT * FROM copy_traders WHERE is_active = FALSE`
        );
        return rows;
    }
}

module.exports = CopyTrader;