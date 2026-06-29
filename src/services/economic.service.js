const axios = require('axios');

class EconomicService {
    constructor() {
        this.apiKey = process.env.ALPHA_VANTAGE_API_KEY;
        this.baseUrl = 'https://www.alphavantage.co/query';
        this.calendar = [];
        this.lastFetch = null;

        console.log('📊 Economic Service initialized with API Key:', this.apiKey ? '✅ Set' : '❌ Missing');
    }

    // Fetch economic events from Alpha Vantage
    async fetchEconomicEvents() {
        try {
            console.log('📤 Fetching economic events from Alpha Vantage...');

            const events = [];

            // Fetch GDP data
            try {
                const gdpResponse = await axios.get(this.baseUrl, {
                    params: {
                        function: 'GDP',
                        apikey: this.apiKey,
                    }
                });

                if (gdpResponse.data.data) {
                    const gdpData = gdpResponse.data.data;
                    const entries = Object.entries(gdpData).slice(0, 3);
                    for (const [date, value] of entries) {
                        const parsedValue = parseFloat(value);
                        if (!isNaN(parsedValue)) {
                            events.push({
                                id: `gdp-${Date.now()}-${events.length}`,
                                title: 'US GDP Growth Rate',
                                country: 'US',
                                currency: 'USD',
                                impact: 'High',
                                previous: null,
                                forecast: null,
                                actual: parsedValue.toFixed(2) + '%',
                                date: date,
                                time: '08:30',
                                type: 'Economic Indicator',
                                source: 'US Bureau of Economic Analysis',
                            });
                        }
                    }
                }
            } catch (error) {
                console.log('⚠️ GDP fetch error:', error.message);
            }

            // Fetch CPI data
            try {
                const cpiResponse = await axios.get(this.baseUrl, {
                    params: {
                        function: 'CPI',
                        apikey: this.apiKey,
                    }
                });

                if (cpiResponse.data.data) {
                    const cpiData = cpiResponse.data.data;
                    const entries = Object.entries(cpiData).slice(0, 3);
                    for (const [date, value] of entries) {
                        const parsedValue = parseFloat(value);
                        if (!isNaN(parsedValue)) {
                            events.push({
                                id: `cpi-${Date.now()}-${events.length}`,
                                title: 'US CPI Inflation Rate',
                                country: 'US',
                                currency: 'USD',
                                impact: 'High',
                                previous: null,
                                forecast: null,
                                actual: parsedValue.toFixed(2) + '%',
                                date: date,
                                time: '08:30',
                                type: 'Economic Indicator',
                                source: 'US Bureau of Labor Statistics',
                            });
                        }
                    }
                }
            } catch (error) {
                console.log('⚠️ CPI fetch error:', error.message);
            }

            // Fetch Unemployment data
            try {
                const unemploymentResponse = await axios.get(this.baseUrl, {
                    params: {
                        function: 'UNEMPLOYMENT',
                        apikey: this.apiKey,
                    }
                });

                if (unemploymentResponse.data.data) {
                    const unemploymentData = unemploymentResponse.data.data;
                    const entries = Object.entries(unemploymentData).slice(0, 3);
                    for (const [date, value] of entries) {
                        const parsedValue = parseFloat(value);
                        if (!isNaN(parsedValue)) {
                            events.push({
                                id: `unemployment-${Date.now()}-${events.length}`,
                                title: 'US Unemployment Rate',
                                country: 'US',
                                currency: 'USD',
                                impact: 'High',
                                previous: null,
                                forecast: null,
                                actual: parsedValue.toFixed(2) + '%',
                                date: date,
                                time: '08:30',
                                type: 'Economic Indicator',
                                source: 'US Bureau of Labor Statistics',
                            });
                        }
                    }
                }
            } catch (error) {
                console.log('⚠️ Unemployment fetch error:', error.message);
            }

            // Fetch Federal Funds Rate
            try {
                const fedResponse = await axios.get(this.baseUrl, {
                    params: {
                        function: 'FEDFUNDS',
                        apikey: this.apiKey,
                    }
                });

                if (fedResponse.data.data) {
                    const fedData = fedResponse.data.data;
                    const entries = Object.entries(fedData).slice(0, 3);
                    for (const [date, value] of entries) {
                        const parsedValue = parseFloat(value);
                        if (!isNaN(parsedValue)) {
                            events.push({
                                id: `fed-${Date.now()}-${events.length}`,
                                title: 'Federal Funds Rate',
                                country: 'US',
                                currency: 'USD',
                                impact: 'High',
                                previous: null,
                                forecast: null,
                                actual: parsedValue.toFixed(2) + '%',
                                date: date,
                                time: '14:00',
                                type: 'Monetary Policy',
                                source: 'Federal Reserve',
                            });
                        }
                    }
                }
            } catch (error) {
                console.log('⚠️ FEDFUNDS fetch error:', error.message);
            }

            // If we got events, return them
            if (events.length > 0) {
                console.log(`✅ Fetched ${events.length} economic events`);
                this.calendar = events;
                this.lastFetch = new Date();
                return events;
            }

            // If no events, use fallback
            console.log('⚠️ No events fetched, using fallback data');
            return this.getFallbackEvents();

        } catch (error) {
            console.error('❌ Error fetching economic events:', error.message);
            return this.getFallbackEvents();
        }
    }

    // Fallback events when API fails
    getFallbackEvents() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dayAfter = new Date(today);
        dayAfter.setDate(dayAfter.getDate() + 2);

        return [
            {
                id: 'fallback-1',
                title: 'US GDP Growth Rate (Q4)',
                country: 'US',
                currency: 'USD',
                impact: 'High',
                previous: '3.2%',
                forecast: '2.8%',
                actual: '3.0%',
                date: today.toISOString().split('T')[0],
                time: '08:30',
                type: 'Economic Indicator',
                source: 'US Bureau',
            },
            {
                id: 'fallback-2',
                title: 'US CPI Inflation Rate',
                country: 'US',
                currency: 'USD',
                impact: 'High',
                previous: '3.4%',
                forecast: '3.2%',
                actual: null,
                date: tomorrow.toISOString().split('T')[0],
                time: '08:30',
                type: 'Economic Indicator',
                source: 'US Bureau',
            },
            {
                id: 'fallback-3',
                title: 'ECB Interest Rate Decision',
                country: 'EU',
                currency: 'EUR',
                impact: 'High',
                previous: '4.5%',
                forecast: '4.5%',
                actual: null,
                date: new Date(today.setDate(today.getDate() + 3)).toISOString().split('T')[0],
                time: '09:45',
                type: 'Monetary Policy',
                source: 'ECB',
            },
            {
                id: 'fallback-4',
                title: 'UK Retail Sales (MoM)',
                country: 'UK',
                currency: 'GBP',
                impact: 'Medium',
                previous: '1.2%',
                forecast: '0.8%',
                actual: null,
                date: new Date(today.setDate(today.getDate() + 2)).toISOString().split('T')[0],
                time: '07:00',
                type: 'Economic Indicator',
                source: 'ONS',
            },
            {
                id: 'fallback-5',
                title: 'German Manufacturing PMI',
                country: 'Germany',
                currency: 'EUR',
                impact: 'Medium',
                previous: '45.8',
                forecast: '46.2',
                actual: null,
                date: new Date(today.setDate(today.getDate() + 1)).toISOString().split('T')[0],
                time: '03:30',
                type: 'PMI',
                source: 'S&P Global',
            },
            {
                id: 'fallback-6',
                title: 'US Non-Farm Payrolls',
                country: 'US',
                currency: 'USD',
                impact: 'High',
                previous: '275K',
                forecast: '200K',
                actual: null,
                date: new Date(today.setDate(today.getDate() + 5)).toISOString().split('T')[0],
                time: '08:30',
                type: 'Employment',
                source: 'US Bureau',
            },
        ];
    }

    // Get all events with optional filters
    async getEvents(filters = {}) {
        let events = this.calendar;

        // If cache is empty or older than 1 hour, refresh
        if (!this.calendar.length || !this.lastFetch || 
            (Date.now() - this.lastFetch.getTime() > 3600000)) {
            events = await this.fetchEconomicEvents();
            this.calendar = events;
        }

        // Apply filters
        if (filters.impact) {
            events = events.filter(e => e.impact === filters.impact);
        }

        if (filters.currency) {
            events = events.filter(e => e.currency === filters.currency);
        }

        if (filters.date) {
            events = events.filter(e => e.date === filters.date);
        }

        // Sort by date (closest first)
        events.sort((a, b) => {
            if (a.date < b.date) return -1;
            if (a.date > b.date) return 1;
            return 0;
        });

        return events;
    }

    // Get events by impact level
    async getEventsByImpact(impact) {
        return this.getEvents({ impact });
    }

    // Get today's events
    async getTodayEvents() {
        const today = new Date().toISOString().split('T')[0];
        return this.getEvents({ date: today });
    }

    // Calculate countdown to event
    getCountdown(eventDate) {
        const now = new Date();
        const target = new Date(eventDate);
        const diff = target - now;

        if (diff <= 0) return 'Now';

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        if (days > 0) return `${days}d ${hours}h`;
        if (hours > 0) return `${hours}h ${minutes}m`;
        return `${minutes}m`;
    }
}

module.exports = new EconomicService();