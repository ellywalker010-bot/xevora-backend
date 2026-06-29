

const { db } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    // Find user by email
    static async findByEmail(email) {
        const [rows] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        return rows[0] || null;
    }

    // Find user by ID
    static async findById(id) {
        const [rows] = await db.query(
            `SELECT id, name, email, phone, location, language, avatar, bio, website, 
                    date_of_birth, role, is_active, last_login, referral_code, referral_earnings, 
                    referral_count, created_at, updated_at 
             FROM users WHERE id = ?`,
            [id]
        );
        return rows[0] || null;
    }

    // Find user by referral code
    static async findByReferralCode(referralCode) {
        const [rows] = await db.query(
            'SELECT * FROM users WHERE referral_code = ?',
            [referralCode]
        );
        return rows[0] || null;
    }

    // Generate unique referral code
    static async generateReferralCode(name) {
        const prefix = name ? name.substring(0, 3).toUpperCase() : 'XEV';
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code;
        let isUnique = false;
        let attempts = 0;

        while (!isUnique && attempts < 10) {
            let suffix = '';
            for (let i = 0; i < 4; i++) {
                suffix += characters.charAt(Math.floor(Math.random() * characters.length));
            }
            code = `${prefix}${suffix}`;
            const existing = await this.findByReferralCode(code);
            if (!existing) {
                isUnique = true;
            }
            attempts++;
        }

        if (!isUnique) {
            code = `XEV${Math.floor(1000 + Math.random() * 9000)}`;
            const existing = await this.findByReferralCode(code);
            if (existing) {
                code = `XEV${Math.floor(10000 + Math.random() * 90000)}`;
            }
        }

        return code;
    }

    // Create new user
    static async create(userData) {
        const { name, email, password, referralCode } = userData;
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const userReferralCode = await this.generateReferralCode(name);

        let referredBy = null;
        if (referralCode) {
            const referrer = await this.findByReferralCode(referralCode);
            if (referrer) {
                referredBy = referrer.id;
            }
        }

        const [result] = await db.query(
            `INSERT INTO users (name, email, password, referral_code, referred_by) 
             VALUES (?, ?, ?, ?, ?)`,
            [name, email, hashedPassword, userReferralCode, referredBy]
        );

        const userId = result.insertId;

        if (referredBy) {
            await db.query(
                `INSERT INTO referrals (referrer_id, referred_user_id, referral_code, status) 
                 VALUES (?, ?, ?, 'pending')`,
                [referredBy, userId, referralCode]
            );
            
            await db.query(
                'UPDATE users SET referral_count = referral_count + 1 WHERE id = ?',
                [referredBy]
            );
        }

        return await this.findById(userId);
    }

    // Update user
    static async update(id, data) {
        const updates = [];
        const values = [];

        const allowedFields = ['name', 'email', 'phone', 'location', 'language', 
                              'bio', 'website', 'avatar', 'date_of_birth'];
        
        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updates.push(`${field} = ?`);
                values.push(data[field]);
            }
        }

        if (updates.length === 0) return null;

        values.push(id);
        await db.query(
            `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
            values
        );

        return await this.findById(id);
    }

    // Update last login
    static async updateLastLogin(id) {
        await db.query(
            'UPDATE users SET last_login = NOW() WHERE id = ?',
            [id]
        );
    }

    // Delete user
    static async delete(id) {
        const [result] = await db.query(
            'DELETE FROM users WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }

    // Compare password
    static async comparePassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    // Get all users (admin)
    static async findAll() {
        const [rows] = await db.query(
            `SELECT id, name, email, role, is_active, last_login, referral_code, 
                    referral_earnings, referral_count, created_at 
             FROM users`
        );
        return rows;
    }

    // Update password
    static async updatePassword(id, newPassword) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        
        await db.query(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedPassword, id]
        );
        return true;
    }

    // Get referral stats
    static async getReferralStats(userId) {
        const [stats] = await db.query(
            `SELECT 
                COUNT(*) as total_referrals,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_referrals,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_referrals
             FROM referrals 
             WHERE referrer_id = ?`,
            [userId]
        );

        const [earnings] = await db.query(
            'SELECT referral_earnings FROM users WHERE id = ?',
            [userId]
        );

        return {
            totalReferrals: stats[0]?.total_referrals || 0,
            completedReferrals: stats[0]?.completed_referrals || 0,
            pendingReferrals: stats[0]?.pending_referrals || 0,
            totalEarnings: parseFloat(earnings[0]?.referral_earnings || 0),
        };
    }

    // Get referral history
    static async getReferralHistory(userId) {
        const [history] = await db.query(
            `SELECT 
                r.*,
                u.name as referred_user_name,
                u.email as referred_user_email,
                u.created_at as referred_user_joined
             FROM referrals r
             JOIN users u ON r.referred_user_id = u.id
             WHERE r.referrer_id = ?
             ORDER BY r.created_at DESC
             LIMIT 50`,
            [userId]
        );
        return history;
    }

    // Complete referral (mark as completed)
    static async completeReferral(referralId) {
        const [referrals] = await db.query(
            'SELECT * FROM referrals WHERE id = ?',
            [referralId]
        );

        if (referrals.length === 0) return null;

        const referral = referrals[0];
        
        if (referral.status === 'completed') {
            return { alreadyCompleted: true };
        }

        await db.query(
            `UPDATE referrals 
             SET status = 'completed', completed_at = NOW() 
             WHERE id = ?`,
            [referralId]
        );

        const rewardAmount = parseFloat(referral.reward_amount) || 1.00;
        
        await db.query(
            'UPDATE users SET referral_earnings = referral_earnings + ? WHERE id = ?',
            [rewardAmount, referral.referrer_id]
        );

        await db.query(
            `INSERT INTO referral_transactions 
             (user_id, referral_id, amount, type, status, description) 
             VALUES (?, ?, ?, 'credit', 'completed', ?)`,
            [referral.referrer_id, referralId, rewardAmount, `Referral reward for ${rewardAmount} USD`]
        );

        return { success: true, rewardAmount };
    }
}

module.exports = User;



