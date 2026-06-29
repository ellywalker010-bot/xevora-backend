const { db } = require('../config/database');

class Bot {
    // Get all active bots
    static async getAll() {
        const [rows] = await db.query(
            'SELECT * FROM ea_bots WHERE is_active = TRUE ORDER BY price ASC'
        );
        return rows;
    }

    // Get featured bots
    static async getFeatured() {
        const [rows] = await db.query(
            'SELECT * FROM ea_bots WHERE is_featured = TRUE AND is_active = TRUE'
        );
        return rows;
    }

    // Get bot by ID
    static async getById(id) {
        const [rows] = await db.query(
            'SELECT * FROM ea_bots WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    }

    // Create new bot (Admin)
    static async create(data) {
        const { name, description, strategy, price, risk_level, pairs, performance_win_rate, performance_monthly_return } = data;
        
        const [result] = await db.query(
            `INSERT INTO ea_bots (name, description, strategy, price, risk_level, pairs, performance_win_rate, performance_monthly_return)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [name, description, strategy, price, risk_level, pairs, performance_win_rate || 0, performance_monthly_return || 0]
        );

        return await this.getById(result.insertId);
    }

    // Update bot (Admin)
    static async update(id, data) {
        const updates = [];
        const values = [];

        const fields = ['name', 'description', 'strategy', 'price', 'risk_level', 'pairs', 'performance_win_rate', 'performance_monthly_return', 'is_active', 'is_featured'];
        
        for (const field of fields) {
            if (data[field] !== undefined) {
                updates.push(`${field} = ?`);
                values.push(data[field]);
            }
        }

        if (updates.length === 0) return null;

        values.push(id);
        await db.query(
            `UPDATE ea_bots SET ${updates.join(', ')} WHERE id = ?`,
            values
        );

        return await this.getById(id);
    }

    // Delete bot (Admin)
    static async delete(id) {
        const [result] = await db.query(
            'DELETE FROM ea_bots WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }

    // Check if user has active subscription to bot
    static async getUserSubscription(userId, botId) {
        const [rows] = await db.query(
            `SELECT * FROM user_bot_subscriptions 
             WHERE user_id = ? AND bot_id = ? AND status = 'active' AND is_active = TRUE
             AND (expiry_date IS NULL OR expiry_date > NOW())`,
            [userId, botId]
        );
        return rows[0] || null;
    }

    // Subscribe user to bot
    static async subscribeUser(userId, botId, paymentId, amount) {
        const [result] = await db.query(
            `INSERT INTO user_bot_subscriptions (user_id, bot_id, status, payment_id, amount_paid, start_date, expiry_date)
             VALUES (?, ?, 'active', ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY))`,
            [userId, botId, paymentId, amount]
        );
        
        return result.insertId;
    }

    // Unsubscribe user from bot
    static async unsubscribeUser(userId, botId) {
        const [result] = await db.query(
            `UPDATE user_bot_subscriptions 
             SET status = 'inactive', is_active = FALSE, updated_at = NOW()
             WHERE user_id = ? AND bot_id = ? AND status = 'active'`,
            [userId, botId]
        );
        return result.affectedRows > 0;
    }

    // Get user's active bots
    static async getUserActiveBots(userId) {
        const [rows] = await db.query(
            `SELECT b.*, s.id as subscription_id, s.start_date, s.expiry_date
             FROM user_bot_subscriptions s
             JOIN ea_bots b ON s.bot_id = b.id
             WHERE s.user_id = ? AND s.status = 'active' AND s.is_active = TRUE
             AND (s.expiry_date IS NULL OR s.expiry_date > NOW())`,
            [userId]
        );
        return rows;
    }

    // Admin: Get all subscriptions
    static async getAllSubscriptions() {
        const [rows] = await db.query(
            `SELECT s.*, u.name as user_name, u.email as user_email, b.name as bot_name
             FROM user_bot_subscriptions s
             JOIN users u ON s.user_id = u.id
             JOIN ea_bots b ON s.bot_id = b.id
             ORDER BY s.created_at DESC`
        );
        return rows;
    }

    // Admin: Get subscription stats
    static async getSubscriptionStats() {
        const [rows] = await db.query(
            `SELECT 
                COUNT(*) as total_subscriptions,
                SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_subscriptions,
                SUM(amount_paid) as total_revenue
             FROM user_bot_subscriptions
             WHERE status = 'active' OR status = 'expired'`
        );
        return rows[0];
    }
}

module.exports = Bot;