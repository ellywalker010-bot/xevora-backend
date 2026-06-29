const BaseBot = require('./base-bot');

class GridWarriorBot extends BaseBot {
    constructor(config = {}) {
        super({
            name: 'Grid Warrior',
            strategy: 'Grid Trading',
            symbols: config.symbols || ['USD/JPY', 'EUR/JPY'],
            riskLevel: 'Medium',
            lotSize: config.lotSize || 0.01,
            maxTrades: config.maxTrades || 15,
            stopLoss: config.stopLoss || 30,
            takeProfit: config.takeProfit || 30,
            trailingStop: config.trailingStop || false,
        });
        this.gridLevels = config.gridLevels || 5;
        this.gridSize = config.gridSize || 20; // pips
        this.gridRange = config.gridRange || 100; // pips
    }

    async analyzeMarket(symbol, marketData) {
        const prices = marketData.prices || [];
        
        if (prices.length < 10) {
            return { signal: 'waiting', reason: 'Not enough data' };
        }

        const currentPrice = prices[prices.length - 1];
        const centerPrice = prices.slice(-10).reduce((a, b) => a + b, 0) / 10;
        
        // Grid trading - buy at grid levels below center, sell above
        const priceDiff = (currentPrice - centerPrice) / (this.gridSize / 10000);
        
        let signal = 'hold';
        let reason = 'Price within grid range';

        // Buy when price is at lower grid levels
        if (priceDiff < -this.gridLevels / 2) {
            signal = 'buy';
            reason = `Price at lower grid level ${Math.round(priceDiff)}`;
        }
        // Sell when price is at upper grid levels
        else if (priceDiff > this.gridLevels / 2) {
            signal = 'sell';
            reason = `Price at upper grid level ${Math.round(priceDiff)}`;
        }

        const entryPrice = currentPrice;
        const stopLoss = signal === 'buy' 
            ? entryPrice - (this.stopLoss / 10000) 
            : entryPrice + (this.stopLoss / 10000);
        const takeProfit = signal === 'buy'
            ? entryPrice + (this.takeProfit / 10000)
            : entryPrice - (this.takeProfit / 10000);

        return {
            signal,
            reason,
            entryPrice,
            stopLoss,
            takeProfit,
            indicators: { centerPrice, priceDiff, gridLevel: Math.round(priceDiff) },
            confidence: this.calculateConfidence(signal, priceDiff),
        };
    }

    async getSignal(symbol, marketData) {
        return await this.analyzeMarket(symbol, marketData);
    }

    async executeTrade(symbol, signal, account) {
        if (signal.signal === 'hold' || signal.signal === 'waiting') {
            return {
                executed: false,
                reason: signal.reason,
                signal: signal.signal,
            };
        }

        const tradeValue = this.lotSize * 100000;
        if (!this.checkRisk(account, tradeValue)) {
            return {
                executed: false,
                reason: 'Risk limit exceeded',
                signal: signal.signal,
            };
        }

        const trade = this.formatTrade(
            symbol,
            signal.signal,
            signal.entryPrice,
            signal.stopLoss,
            signal.takeProfit
        );

        return {
            executed: true,
            trade,
            reason: signal.reason,
            confidence: signal.confidence,
        };
    }

    calculateConfidence(signal, priceDiff) {
        if (signal === 'hold' || signal === 'waiting') return 0;
        
        let confidence = 50;
        const absDiff = Math.abs(priceDiff);
        
        if (absDiff > 5) confidence += 30;
        else if (absDiff > 3) confidence += 20;
        else confidence += 10;
        
        return Math.min(confidence, 90);
    }
}

module.exports = GridWarriorBot;