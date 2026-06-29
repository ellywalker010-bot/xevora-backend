const BaseBot = require('./base-bot');

class TrendHunterBot extends BaseBot {
    constructor(config = {}) {
        super({
            name: 'Trend Hunter',
            strategy: 'Trend Following',
            symbols: config.symbols || ['EUR/USD', 'USD/JPY', 'AUD/USD'],
            riskLevel: 'Low',
            lotSize: config.lotSize || 0.02,
            maxTrades: config.maxTrades || 5,
            stopLoss: config.stopLoss || 40,
            takeProfit: config.takeProfit || 80,
            trailingStop: config.trailingStop || true,
        });
        this.fastEMA = config.fastEMA || 9;
        this.slowEMA = config.slowEMA || 26;
        this.macdSignal = config.macdSignal || 9;
        this.trendStrength = config.trendStrength || 0.3;
    }

    async analyzeMarket(symbol, marketData) {
        const prices = marketData.prices || [];
        
        if (prices.length < this.slowEMA + this.macdSignal) {
            return { signal: 'waiting', reason: 'Not enough data' };
        }

        // Calculate EMAs
        const fastEMA = this.calculateEMA(prices, this.fastEMA);
        const slowEMA = this.calculateEMA(prices, this.slowEMA);
        
        // Calculate MACD
        const macd = fastEMA - slowEMA;
        const signalLine = this.calculateEMA([macd], this.macdSignal);
        
        // Calculate trend strength
        const trend = this.calculateTrend(prices);
        
        let signal = 'hold';
        let reason = 'No clear trend';

        // Bullish trend: MACD above signal line, trend strength positive
        if (macd > signalLine && trend > this.trendStrength) {
            signal = 'buy';
            reason = 'Strong bullish trend detected';
        }
        // Bearish trend: MACD below signal line, trend strength negative
        else if (macd < signalLine && trend < -this.trendStrength) {
            signal = 'sell';
            reason = 'Strong bearish trend detected';
        }

        const currentPrice = prices[prices.length - 1];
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
            indicators: { fastEMA, slowEMA, macd, signalLine, trend },
            confidence: this.calculateConfidence(signal, macd, trend),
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

    // Helper methods
    calculateEMA(prices, period) {
        if (prices.length < period) return prices[prices.length - 1] || 0;
        
        const slice = prices.slice(-period);
        const multiplier = 2 / (period + 1);
        let ema = slice[0];
        
        for (let i = 1; i < slice.length; i++) {
            ema = (slice[i] - ema) * multiplier + ema;
        }
        return ema;
    }

    calculateTrend(prices) {
        if (prices.length < 20) return 0;
        const current = prices[prices.length - 1];
        const previous = prices[prices.length - 20];
        return (current - previous) / previous;
    }

    calculateConfidence(signal, macd, trend) {
        if (signal === 'hold' || signal === 'waiting') return 0;
        
        let confidence = 50;
        
        if (Math.abs(macd) > 0.001) confidence += 20;
        if (Math.abs(trend) > 0.2) confidence += 20;
        
        return Math.min(confidence, 95);
    }
}

module.exports = TrendHunterBot;