const Bot = require('../models/Bot');
const { db } = require('../config/database');
const ScalperProBot = require('../ea-logic/scalper-pro');
const TrendHunterBot = require('../ea-logic/trend-hunter'); // Create similar
const BreakoutMasterBot = require('../ea-logic/breakout-master'); // Create similar
// ... import other bots

class EAExecutor {
    constructor() {
        this.activeBots = new Map(); // userId -> { botInstance, subscription }
        this.marketData = new Map(); // symbol -> { prices, volume, timestamp }
        this.running = false;
        this.interval = null;
    }

    // Start the EA executor
    async start() {
        if (this.running) return;
        this.running = true;
        console.log('🤖 EA Executor started');

        // Load all active subscriptions
        await this.loadActiveSubscriptions();

        // Start monitoring loop (every 5 seconds)
        this.interval = setInterval(async () => {
            await this.executeBots();
        }, 5000);

        // Also update market data every second
        this.marketInterval = setInterval(async () => {
            await this.updateMarketData();
        }, 1000);
    }

    // Stop the EA executor
    stop() {
        this.running = false;
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        if (this.marketInterval) {
            clearInterval(this.marketInterval);
            this.marketInterval = null;
        }
        console.log('🤖 EA Executor stopped');
    }

    // Load all active subscriptions
    async loadActiveSubscriptions() {
        try {
            const [subscriptions] = await db.query(
                `SELECT s.*, u.email as user_email, b.name as bot_name, 
                 b.strategy as bot_strategy, b.pairs as bot_pairs
                 FROM user_bot_subscriptions s
                 JOIN users u ON s.user_id = u.id
                 JOIN ea_bots b ON s.bot_id = b.id
                 WHERE s.status = 'active' AND s.is_active = TRUE
                 AND (s.expiry_date IS NULL OR s.expiry_date > NOW())`
            );

            for (const sub of subscriptions) {
                await this.activateBot(sub);
            }

            console.log(`✅ Loaded ${subscriptions.length} active subscriptions`);
        } catch (error) {
            console.error('Error loading subscriptions:', error);
        }
    }

    // Activate a specific bot for a user
    async activateBot(subscription) {
        const userId = subscription.user_id;
        const botName = subscription.bot_name;

        // Create bot instance based on name
        let botInstance;
        switch (botName) {
            case 'Scalper Pro':
                botInstance = new ScalperProBot({
                    lotSize: 0.01,
                    maxTrades: 10,
                });
                break;
            case 'Trend Hunter':
                // botInstance = new TrendHunterBot(...);
                // For now, use ScalperPro as fallback
                botInstance = new ScalperProBot({
                    lotSize: 0.02,
                    maxTrades: 5,
                });
                break;
            // Add other bots here
            default:
                botInstance = new ScalperProBot();
        }

        this.activeBots.set(userId, {
            bot: botInstance,
            subscription: subscription,
            lastTrade: null,
            tradeCount: 0,
            dailyLoss: 0,
        });

        // Log activation
        await this.logActivity(userId, subscription.bot_id, 'activation', {
            botName: botName,
            strategy: subscription.bot_strategy,
        });

        console.log(`🤖 Activated ${botName} for user ${userId}`);
    }

    // Deactivate a bot for a user
    async deactivateBot(userId) {
        if (this.activeBots.has(userId)) {
            const data = this.activeBots.get(userId);
            await this.logActivity(userId, data.subscription.bot_id, 'deactivation', {
                botName: data.subscription.bot_name,
                totalTrades: data.tradeCount,
            });
            this.activeBots.delete(userId);
            console.log(`🤖 Deactivated bot for user ${userId}`);
            return true;
        }
        return false;
    }

    // Update market data (simulated - in real app, fetch from MT5)
    async updateMarketData() {
        const symbols = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD'];
        
        for (const symbol of symbols) {
            // Simulate price movement
            const basePrice = this.getBasePrice(symbol);
            const change = (Math.random() - 0.5) * 0.002; // Random small change
            const price = basePrice + (basePrice * change);
            
            const data = this.marketData.get(symbol) || { prices: [], volume: [] };
            data.prices.push(price);
            data.volume.push(Math.random() * 100);
            
            // Keep only last 100 data points
            if (data.prices.length > 100) data.prices.shift();
            if (data.volume.length > 100) data.volume.shift();
            
            data.timestamp = new Date().toISOString();
            this.marketData.set(symbol, data);
        }
    }

    // Get base price for symbol (mock data)
    getBasePrice(symbol) {
        const basePrices = {
            'EUR/USD': 1.0850,
            'GBP/USD': 1.2650,
            'USD/JPY': 149.50,
            'AUD/USD': 0.6550,
        };
        return basePrices[symbol] || 1.0000;
    }

    // Execute all active bots
    async executeBots() {
        for (const [userId, data] of this.activeBots) {
            try {
                await this.executeBot(userId, data);
            } catch (error) {
                console.error(`Error executing bot for user ${userId}:`, error);
            }
        }
    }

    // Execute a single bot
    async executeBot(userId, data) {
        const { bot, subscription, tradeCount, dailyLoss } = data;
        const symbols = subscription.bot_pairs ? subscription.bot_pairs.split(',') : ['EUR/USD'];

        // Check daily loss limit (2% of balance)
        if (dailyLoss > 200) {
            console.log(`⚠️ Daily loss limit reached for user ${userId}`);
            return;
        }

        // Check max trades per day (10)
        if (tradeCount >= 10) {
            console.log(`⚠️ Max trades reached for user ${userId}`);
            return;
        }

        for (const symbol of symbols) {
            const marketData = this.marketData.get(symbol.trim());
            if (!marketData) continue;

            try {
                // Get signal from bot
                const signal = await bot.getSignal(symbol.trim(), marketData);
                
                if (signal.signal === 'buy' || signal.signal === 'sell') {
                    // Execute trade
                    const account = { 
                        balance: 10000, // In real app, get from MT5
                        equity: 10200,
                    };
                    
                    const result = await bot.executeTrade(symbol.trim(), signal, account);
                    
                    if (result.executed) {
                        // Log trade
                        await this.logTrade(userId, subscription.bot_id, result);
                        
                        // Update counters
                        data.tradeCount += 1;
                        data.lastTrade = new Date();
                        
                        console.log(`📊 ${bot.name} executed ${result.trade.action} on ${symbol} for user ${userId}`);
                    }
                }
            } catch (error) {
                console.error(`Error on ${symbol}:`, error);
            }
        }
    }

    // Log trade to database
    async logTrade(userId, botId, result) {
        try {
            await db.query(
                `INSERT INTO trading_logs (user_id, bot_id, trade_type, pair, action, amount, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    userId,
                    botId,
                    result.trade.action,
                    result.trade.symbol,
                    result.trade.action,
                    result.trade.lot * 100000,
                    'success'
                ]
            );
        } catch (error) {
            console.error('Error logging trade:', error);
        }
    }

    // Log activity
    async logActivity(userId, botId, action, data) {
        try {
            await db.query(
                `INSERT INTO activity_logs (user_id, bot_id, action, data)
                 VALUES (?, ?, ?, ?)`,
                [
                    userId,
                    botId,
                    action,
                    JSON.stringify(data)
                ]
            );
        } catch (error) {
            console.error('Error logging activity:', error);
        }
    }

    // Get bot status for a user
    getBotStatus(userId) {
        if (this.activeBots.has(userId)) {
            const data = this.activeBots.get(userId);
            return {
                active: true,
                botName: data.subscription.bot_name,
                strategy: data.subscription.bot_strategy,
                tradeCount: data.tradeCount,
                lastTrade: data.lastTrade,
                dailyLoss: data.dailyLoss,
            };
        }
        return { active: false };
    }

    // Get all active bots status
    getActiveBotsStatus() {
        const status = [];
        for (const [userId, data] of this.activeBots) {
            status.push({
                userId,
                botName: data.subscription.bot_name,
                strategy: data.subscription.bot_strategy,
                tradeCount: data.tradeCount,
                lastTrade: data.lastTrade,
            });
        }
        return status;
    }
}

// Singleton instance
module.exports = new EAExecutor();