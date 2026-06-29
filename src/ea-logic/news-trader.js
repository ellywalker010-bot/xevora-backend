const BaseBot = require('./base-bot');

class NewsTraderBot extends BaseBot {
    constructor(config = {}) {
        super({
            name: 'News Trader',
            strategy: 'News Trading',
            symbols: config.symbols || ['All Major Pairs'],
            riskLevel: 'High',
            lotSize: config.lotSize || 0.01,
            maxTrades: config.maxTrades || 5,
            stopLoss: config.stopLoss || 80,
            takeProfit: config.takeProfit || 150,
            trailingStop: config.trailingStop || false,
        });
        this.volatilityThreshold = config.volatilityThreshold || 0.002;
        this.newsImpact = config.newsImpact || 'high';
    }

    async analyzeMarket(symbol, marketData) {
        const prices = marketData.prices || [];
        const volume = marketData.volume || [];
        
        if (prices.length < 20) {
            return { signal: 'waiting', reason: 'Not enough data' };
        }

        // Check for volatility spike (potential news impact)
        const volatility = this.calculateVolatility(prices);
        const currentPrice = prices[prices.length - 1];
        const avgPrice = prices.slice(-10).reduce((a, b) => a + b, 0) / 10;
        
        let signal = 'hold';
        let reason = 'No significant news impact detected';

        // Simulate news impact - volatility spike with direction
        if (volatility > this.volatilityThreshold) {
            const direction = currentPrice > avgPrice ? 'buy' : 'sell';
            signal = direction;
            reason = `News impact detected with ${direction} direction`;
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
            indicators: { volatility, avgPrice, direction: currentPrice > avgPrice ? 'up' : 'down' },
            confidence: this.calculateConfidence(signal, volatility, volume),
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

    calculateVolatility(prices) {
        if (prices.length < 10) return 0;
        const recent = prices.slice(-10);
        const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
        const variance = recent.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / recent.length;
        return Math.sqrt(variance);
    }

    calculateConfidence(signal, volatility, volume) {
        if (signal === 'hold' || signal === 'waiting') return 0;
        
        let confidence = 50;
        
        if (volatility > 0.003) confidence += 25;
        else if (volatility > 0.002) confidence += 15;
        
        if (volume.length > 0 && volume[volume.length - 1] > 100) confidence += 20;
        
        return Math.min(confidence, 90);
    }
}

module.exports = NewsTraderBot;