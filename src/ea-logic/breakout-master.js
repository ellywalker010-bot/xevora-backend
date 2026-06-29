const BaseBot = require('./base-bot');

class BreakoutMasterBot extends BaseBot {
    constructor(config = {}) {
        super({
            name: 'Breakout Master',
            strategy: 'Breakout Trading',
            symbols: config.symbols || ['GBP/USD', 'EUR/GBP'],
            riskLevel: 'High',
            lotSize: config.lotSize || 0.01,
            maxTrades: config.maxTrades || 8,
            stopLoss: config.stopLoss || 60,
            takeProfit: config.takeProfit || 120,
            trailingStop: config.trailingStop || false,
        });
        this.breakoutPeriod = config.breakoutPeriod || 20;
        this.atrPeriod = config.atrPeriod || 14;
        this.breakoutThreshold = config.breakoutThreshold || 1.5;
    }

    async analyzeMarket(symbol, marketData) {
        const prices = marketData.prices || [];
        const volume = marketData.volume || [];
        
        if (prices.length < this.breakoutPeriod) {
            return { signal: 'waiting', reason: 'Not enough data' };
        }

        // Calculate support and resistance
        const recentPrices = prices.slice(-this.breakoutPeriod);
        const high = Math.max(...recentPrices);
        const low = Math.min(...recentPrices);
        const currentPrice = prices[prices.length - 1];
        
        // Calculate ATR (volatility)
        const atr = this.calculateATR(prices, this.atrPeriod);
        
        // Check for breakouts
        const resistance = high;
        const support = low;
        const breakoutAbove = currentPrice > resistance + (atr * this.breakoutThreshold);
        const breakoutBelow = currentPrice < support - (atr * this.breakoutThreshold);
        
        let signal = 'hold';
        let reason = 'No breakout detected';

        if (breakoutAbove) {
            signal = 'buy';
            reason = `Breakout above resistance at ${resistance.toFixed(4)}`;
        } else if (breakoutBelow) {
            signal = 'sell';
            reason = `Breakout below support at ${support.toFixed(4)}`;
        }

        const entryPrice = currentPrice;
        const stopLoss = signal === 'buy' 
            ? entryPrice - (atr * 1.5) 
            : entryPrice + (atr * 1.5);
        const takeProfit = signal === 'buy'
            ? entryPrice + (atr * 3)
            : entryPrice - (atr * 3);

        return {
            signal,
            reason,
            entryPrice,
            stopLoss,
            takeProfit,
            indicators: { high, low, atr, resistance, support },
            confidence: this.calculateConfidence(signal, atr, volume),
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

    calculateATR(prices, period) {
        if (prices.length < period + 1) return 0.001;
        
        const tr = [];
        for (let i = 1; i < prices.length; i++) {
            const high = prices[i];
            const low = prices[i];
            const prevClose = prices[i - 1];
            const trueRange = Math.max(
                high - low,
                Math.abs(high - prevClose),
                Math.abs(low - prevClose)
            );
            tr.push(trueRange);
        }
        
        return tr.reduce((a, b) => a + b, 0) / tr.length;
    }

    calculateConfidence(signal, atr, volume) {
        if (signal === 'hold' || signal === 'waiting') return 0;
        
        let confidence = 50;
        
        if (atr > 0.002) confidence += 20;
        if (volume.length > 0 && volume[volume.length - 1] > 50) confidence += 20;
        
        return Math.min(confidence, 95);
    }
}

module.exports = BreakoutMasterBot;