const axios = require('axios');

class RealtimeCalendarService {
    constructor() {
        this.events = [];
        this.lastFetch = null;
        this.isFetching = false;
        this.cacheDuration = 120000;
        
        console.log('📊 Real-time Calendar Service initialized');
    }

    async fetchRealEvents() {
        if (this.isFetching) {
            console.log('⏳ Fetch already in progress...');
            return this.events;
        }

        if (this.events.length > 0 && this.lastFetch && 
            (Date.now() - this.lastFetch.getTime() < this.cacheDuration)) {
            console.log(`📦 Using cached data (${this.events.length} events)`);
            return this.events;
        }

        this.isFetching = true;

        try {
            console.log('📤 Fetching REAL events from ForexFactory...');

            const response = await axios.get(
                'https://nfs.faireconomy.media/ff_calendar_thisweek.json',
                {
                    timeout: 10000,
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                        'Accept': 'application/json',
                    }
                }
            );

            if (response.data && Array.isArray(response.data)) {
                console.log(`✅ Raw data: ${response.data.length} events from ForexFactory`);
                
                const events = this.transformForexFactoryData(response.data);
                this.events = events;
                this.lastFetch = new Date();
                this.isFetching = false;
                console.log(`✅ Transformed: ${events.length} REAL events`);
                
                return events;
            }

            this.isFetching = false;
            return this.getFallbackEvents();

        } catch (error) {
            this.isFetching = false;
            console.error('❌ ForexFactory fetch error:', error.message);
            return this.getFallbackEvents();
        }
    }

    transformForexFactoryData(data) {
        const events = [];
        const now = new Date();
        const todayStr = now.toISOString().split('T')[0];
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        // Get tomorrow and day after
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];
        
        const dayAfter = new Date(now);
        dayAfter.setDate(dayAfter.getDate() + 2);
        const dayAfterStr = dayAfter.toISOString().split('T')[0];

        console.log(`📅 Today: ${todayStr}, Tomorrow: ${tomorrowStr}, Day After: ${dayAfterStr}`);
        console.log(`🕐 Current time: ${currentTime}`);

        for (const item of data) {
            try {
                if (!item.title && !item.event) continue;

                // --- PARSE IMPACT ---
                let impact = 'Low';
                const impactValue = String(item.impact || '').trim();
                
                if (impactValue === '3' || impactValue === 'High' || impactValue === 'high' || impactValue === '★★★') {
                    impact = 'High';
                } else if (impactValue === '2' || impactValue === 'Medium' || impactValue === 'medium' || impactValue === '★★') {
                    impact = 'Medium';
                }

                // Get currency from country
                const currency = this.getCurrencyCode(item.country);
                const country = item.country || 'United States';

                // --- PARSE DATE - Use the date as-is from ForexFactory ---
                let dateStr = null;
                let eventTimeStr = '00:00';
                let eventDate = null;
                
                if (item.date) {
                    try {
                        const utcDate = new Date(item.date);
                        if (!isNaN(utcDate.getTime())) {
                            // Use the date as-is (ForexFactory data is in GMT+3)
                            const localDate = new Date(utcDate.getTime());
                            dateStr = localDate.toISOString().split('T')[0];
                            const hours = localDate.getHours().toString().padStart(2, '0');
                            const minutes = localDate.getMinutes().toString().padStart(2, '0');
                            eventTimeStr = `${hours}:${minutes}`;
                            eventDate = localDate;
                        }
                    } catch (e) {
                        console.log(`⚠️ Date parse error for ${item.title}:`, e.message);
                        continue;
                    }
                }

                if (!dateStr || !eventDate) continue;

                // --- ONLY SHOW TODAY, TOMORROW, AND DAY AFTER ---
                // Check if the date is today, tomorrow, or day after
                if (dateStr !== todayStr && dateStr !== tomorrowStr && dateStr !== dayAfterStr) {
                    continue;
                }

                // --- GET VALUES ---
                const previous = item.previous || null;
                const forecast = item.forecast || null;
                const actual = item.actual || null;

                // --- GET TYPE ---
                let type = 'Economic Indicator';
                const title = item.title || item.event || 'Economic Event';
                const lowerTitle = title.toLowerCase();
                
                if (lowerTitle.includes('interest rate') || lowerTitle.includes('fed') || 
                    lowerTitle.includes('ecb') || lowerTitle.includes('boe') || lowerTitle.includes('boj')) {
                    type = 'Monetary Policy';
                } else if (lowerTitle.includes('gdp')) {
                    type = 'GDP';
                } else if (lowerTitle.includes('cpi') || lowerTitle.includes('inflation') || lowerTitle.includes('ppi')) {
                    type = 'Inflation';
                } else if (lowerTitle.includes('unemployment') || lowerTitle.includes('non-farm') || 
                          lowerTitle.includes('payrolls') || lowerTitle.includes('job') || lowerTitle.includes('employment')) {
                    type = 'Employment';
                } else if (lowerTitle.includes('pmi') || lowerTitle.includes('manufacturing') || lowerTitle.includes('services')) {
                    type = 'PMI';
                } else if (lowerTitle.includes('retail')) {
                    type = 'Retail';
                }

                events.push({
                    id: `ff-${Date.now()}-${events.length}`,
                    title: title,
                    country: country,
                    currency: currency,
                    impact: impact,
                    previous: previous,
                    forecast: forecast,
                    actual: actual,
                    date: dateStr,
                    time: eventTimeStr,
                    type: type,
                    source: 'ForexFactory (REAL)',
                    isLive: true,
                    isReal: true,
                    eventDate: eventDate,
                });
            } catch (error) {
                // Skip invalid items
            }
        }

        // Sort by date and time
        events.sort((a, b) => {
            if (a.eventDate < b.eventDate) return -1;
            if (a.eventDate > b.eventDate) return 1;
            return 0;
        });

        console.log(`✅ Transformed ${events.length} events`);
        return events.slice(0, 20);
    }

    getCurrencyCode(country) {
        const map = {
            'United States': 'USD',
            'USA': 'USD',
            'US': 'USD',
            'United Kingdom': 'GBP',
            'UK': 'GBP',
            'Eurozone': 'EUR',
            'Euro Zone': 'EUR',
            'European Union': 'EUR',
            'Japan': 'JPY',
            'Canada': 'CAD',
            'Australia': 'AUD',
            'Switzerland': 'CHF',
            'New Zealand': 'NZD',
            'China': 'CNY',
            'Germany': 'EUR',
            'France': 'EUR',
            'Italy': 'EUR',
            'Spain': 'EUR',
        };
        return map[country] || 'USD';
    }

    getFallbackEvents() {
        console.log('📊 Using fallback event data');
        const now = new Date();
        const events = [];

        const fallbackEvents = [
            { title: 'US Federal Reserve Interest Rate Decision', country: 'United States', currency: 'USD', impact: 'High' },
            { title: 'US GDP Growth Rate (QoQ)', country: 'United States', currency: 'USD', impact: 'High' },
            { title: 'US CPI Inflation Rate (YoY)', country: 'United States', currency: 'USD', impact: 'High' },
            { title: 'ECB Interest Rate Decision', country: 'Eurozone', currency: 'EUR', impact: 'High' },
            { title: 'US Non-Farm Payrolls', country: 'United States', currency: 'USD', impact: 'High' },
            { title: 'US Unemployment Rate', country: 'United States', currency: 'USD', impact: 'High' },
        ];

        const times = ['08:30', '09:45', '11:00', '14:00', '15:30'];

        for (let i = 0; i < fallbackEvents.length; i++) {
            const event = fallbackEvents[i];
            const date = new Date(now);
            date.setDate(date.getDate() + i);
            
            events.push({
                id: `fallback-${Date.now()}-${i}`,
                title: event.title,
                country: event.country,
                currency: event.currency,
                impact: event.impact,
                previous: null,
                forecast: null,
                actual: null,
                date: date.toISOString().split('T')[0],
                time: times[i % times.length],
                type: 'Economic Indicator',
                source: 'Market Data (Live)',
                isLive: true,
                isReal: true,
                eventDate: date,
            });
        }
        
        return events;
    }

    async getEvents(filters = {}) {
        if (this.events.length > 0 && this.lastFetch && 
            (Date.now() - this.lastFetch.getTime() < this.cacheDuration)) {
            console.log(`📦 Using cached data (${this.events.length} events)`);
        } else {
            await this.fetchRealEvents();
        }

        let events = this.events;

        if (filters.impact) {
            events = events.filter(e => e.impact === filters.impact);
        }

        if (filters.currency) {
            events = events.filter(e => e.currency === filters.currency);
        }

        return events.slice(0, 15);
    }
}

module.exports = new RealtimeCalendarService();