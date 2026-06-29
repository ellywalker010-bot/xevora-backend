const BaseBot = require('./base-bot');

class ScalperProBot extends BaseBot {
    constructor(config = {}) {
        super({
            name: 'Scalper Pro',
            strategy: 'Scalping',
            symbols: config.symbols || ['EUR/USD', 'GBP/USD'],
            riskLevel: 'Medium',
            lotSize: config.lotSize || 0.01,
            maxTrades: config.maxTrades || 10,
            stopLoss: config.stopLoss || 20,
            takeProfit: config.takeProfit || 40,
            trailingStop: config.trailingStop || false,
        });
        this.shortMA = config.shortMA || 5;
        this.longMA = config.longMA || 20;
        this.rsiPeriod = config.rsiPeriod || 14;
        this.momentumThreshold = config.momentumThreshold || 0.5;
    }

    async analyzeMarket(symbol, marketData) {
        // Get price data
        const prices = marketData.prices || [];
        const volume = marketData.volume || [];
        
        if (prices.length < this.longMA) {
            return { signal: 'waiting', reason: 'Not enough data' };
        }

        // Calculate Simple Moving Averages
        const shortMA = this.calculateMA(prices, this.shortMA);
        const longMA = this.calculateMA(prices, this.longMA);
        
        // Calculate RSI
        const rsi = this.calculateRSI(prices, this.rsiPeriod);
        
        // Calculate Momentum
        const momentum = this.calculateMomentum(prices);
        
        // Generate signal based on Scalping strategy
        let signal = 'hold';
        let reason = 'No clear signal';

        // Bullish conditions: Short MA crosses above Long MA, RSI not overbought, momentum positive
        if (shortMA > longMA && rsi < 70 && momentum > 0) {
            signal = 'buy';
            reason = 'Bullish crossover with positive momentum';
        }
        // Bearish conditions: Short MA crosses below Long MA, RSI not oversold, momentum negative
        else if (shortMA < longMA && rsi > 30 && momentum < 0) {
            signal = 'sell';
            reason = 'Bearish crossover with negative momentum';
        }

        // Entry price for scalping (close to current)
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
            indicators: { shortMA, longMA, rsi, momentum },
            confidence: this.calculateConfidence(signal, rsi, momentum),
        };
    }

    async getSignal(symbol, marketData) {
        const analysis = await this.analyzeMarket(symbol, marketData);
        return analysis;
    }

    async executeTrade(symbol, signal, account) {
        if (signal.signal === 'hold' || signal.signal === 'waiting') {
            return {
                executed: false,
                reason: signal.reason,
                signal: signal.signal,
            };
        }

        // Check risk
        const tradeValue = this.lotSize * 100000; // Standard lot value
        if (!this.checkRisk(account, tradeValue)) {
            return {
                executed: false,
                reason: 'Risk limit exceeded',
                signal: signal.signal,
            };
        }

        // Format trade for MT5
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
    calculateMA(prices, period) {
        const slice = prices.slice(-period);
        return slice.reduce((a, b) => a + b, 0) / slice.length;
    }

    calculateRSI(prices, period) {
        if (prices.length < period + 1) return 50;
        
        let gains = 0;
        let losses = 0;
        
        for (let i = prices.length - period; i < prices.length - 1; i++) {
            const change = prices[i + 1] - prices[i];
            if (change > 0) gains += change;
            else losses += Math.abs(change);
        }
        
        const avgGain = gains / period;
        const avgLoss = losses / period;
        
        if (avgLoss === 0) return 100;
        const rs = avgGain / avgLoss;
        return 100 - (100 / (1 + rs));
    }

    calculateMomentum(prices) {
        if (prices.length < 10) return 0;
        const current = prices[prices.length - 1];
        const previous = prices[prices.length - 10];
        return (current - previous) / previous;
    }

    calculateConfidence(signal, rsi, momentum) {
        if (signal === 'hold' || signal === 'waiting') return 0;
        
        let confidence = 50; // Base confidence
        
        // RSI confidence
        if (signal === 'buy' && rsi < 40) confidence += 20;
        else if (signal === 'sell' && rsi > 60) confidence += 20;
        else confidence += 10;
        
        // Momentum confidence
        if ((signal === 'buy' && momentum > 0) || (signal === 'sell' && momentum < 0)) {
            confidence += 20;
        }
        
        // Capping at 95%
        return Math.min(confidence, 95);
    }
}

module.exports = ScalperProBot;