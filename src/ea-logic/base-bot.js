// Base Bot Class - All EAs inherit from this
class BaseBot {
    constructor(config) {
        this.name = config.name;
        this.strategy = config.strategy;
        this.symbols = config.symbols || ['EUR/USD'];
        this.riskLevel = config.riskLevel || 'Medium';
        this.lotSize = config.lotSize || 0.01;
        this.maxTrades = config.maxTrades || 5;
        this.stopLoss = config.stopLoss || 50;
        this.takeProfit = config.takeProfit || 100;
        this.trailingStop = config.trailingStop || false;
    }

    // Override this method in each bot
    async analyzeMarket(symbol, marketData) {
        throw new Error('analyzeMarket must be implemented');
    }

    // Override this method in each bot
    async getSignal(symbol, marketData) {
        throw new Error('getSignal must be implemented');
    }

    // Override this method in each bot
    async executeTrade(symbol, signal, account) {
        throw new Error('executeTrade must be implemented');
    }

    // Common method to check risk before trading
    checkRisk(account, tradeSize) {
        const maxRiskPerTrade = 0.02; // 2% risk per trade
        const accountRisk = account.balance * maxRiskPerTrade;
        return tradeSize <= accountRisk;
    }

    // Common method to format trade data
    formatTrade(symbol, action, entryPrice, stopLoss, takeProfit) {
        return {
            symbol,
            action: action.toUpperCase(), // BUY or SELL
            entryPrice,
            stopLoss,
            takeProfit,
            type: 'market',
            lot: this.lotSize,
            timestamp: new Date().toISOString(),
        };
    }
}

module.exports = BaseBot;