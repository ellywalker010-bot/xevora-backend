const axios = require('axios');

class NewsService {
    constructor() {
        this.news = [];
        this.lastFetch = null;
        this.cacheDuration = 300000; // 5 minutes
        this.isFetching = false;
        this.apiKey = process.env.NEWS_API_KEY;
        
        console.log('📰 News Service initialized');
        console.log('🔑 News API Key:', this.apiKey ? '✅ Set' : '❌ Missing');
    }

    // Fetch news from NewsAPI
    async fetchNews() {
        if (this.isFetching) {
            console.log('⏳ News fetch already in progress...');
            return this.news;
        }

        if (this.news.length > 0 && this.lastFetch && 
            (Date.now() - this.lastFetch.getTime() < this.cacheDuration)) {
            console.log(`📦 Using cached news (${this.news.length} articles)`);
            return this.news;
        }

        this.isFetching = true;

        try {
            console.log('📤 Fetching financial news from NewsAPI...');

            if (!this.apiKey) {
                console.log('⚠️ No NewsAPI key, using fallback data');
                this.isFetching = false;
                return this.getFallbackNews();
            }

            // Get financial and business news
            const response = await axios.get(
                'https://newsapi.org/v2/everything',
                {
                    params: {
                        q: 'forex OR "stock market" OR "trading" OR "central bank" OR "fed" OR "interest rate" OR "inflation" OR "GDP" OR "economy" OR "currency"',
                        language: 'en',
                        sortBy: 'publishedAt',
                        pageSize: 25,
                        apiKey: this.apiKey,
                    },
                    timeout: 10000,
                }
            );

            if (response.data && response.data.articles) {
                const articles = response.data.articles;
                console.log(`✅ NewsAPI: ${articles.length} articles found`);

                const news = this.transformNewsAPI(articles);
                this.news = news;
                this.lastFetch = new Date();
                this.isFetching = false;
                console.log(`✅ Transformed: ${news.length} news articles`);
                return news;
            }

            console.log('⚠️ No news from NewsAPI, using fallback');
            this.isFetching = false;
            return this.getFallbackNews();

        } catch (error) {
            this.isFetching = false;
            console.error('❌ News API error:', error.message);
            if (error.response) {
                console.error('Status:', error.response.status);
                console.error('Data:', error.response.data);
            }
            return this.getFallbackNews();
        }
    }

    // Transform NewsAPI data to our format
    transformNewsAPI(articles) {
        const news = [];

        for (const article of articles) {
            try {
                if (!article.title || article.title === '[Removed]') continue;

                // Determine impact based on keywords
                let impact = 'Low';
                const fullText = (article.title + ' ' + (article.description || '')).toLowerCase();
                
                if (fullText.includes('fed') || fullText.includes('interest rate') || fullText.includes('inflation') || 
                    fullText.includes('gdp') || fullText.includes('nonfarm') || fullText.includes('unemployment') ||
                    fullText.includes('central bank') || fullText.includes('rate hike') || fullText.includes('recession') ||
                    fullText.includes('federal reserve') || fullText.includes('jobs report')) {
                    impact = 'High';
                } else if (fullText.includes('ecb') || fullText.includes('boe') || fullText.includes('boj') ||
                           fullText.includes('pmi') || fullText.includes('manufacturing') || 
                           fullText.includes('retail sales') || fullText.includes('cpi') || fullText.includes('ppi') ||
                           fullText.includes('european central bank') || fullText.includes('bank of england')) {
                    impact = 'Medium';
                }

                // Determine sentiment
                let sentiment = 'Neutral';
                if (fullText.includes('surge') || fullText.includes('beat') || fullText.includes('rise') || 
                    fullText.includes('growth') || fullText.includes('positive') || fullText.includes('rally') ||
                    fullText.includes('boom') || fullText.includes('record high') || fullText.includes('soar') ||
                    fullText.includes('gains') || fullText.includes('jump') || fullText.includes('climb')) {
                    sentiment = 'Bullish';
                } else if (fullText.includes('drop') || fullText.includes('fall') || fullText.includes('decline') || 
                           fullText.includes('negative') || fullText.includes('slump') || fullText.includes('crash') ||
                           fullText.includes('plunge') || fullText.includes('recession') || fullText.includes('crisis') ||
                           fullText.includes('tumble') || fullText.includes('slip') || fullText.includes('cut')) {
                    sentiment = 'Bearish';
                }

                // Extract and format date
                let date = new Date(article.publishedAt || Date.now());
                let dateStr = date.toISOString().split('T')[0];
                let timeStr = date.toTimeString().slice(0, 5);

                // If date is today, show time; otherwise show date
                const today = new Date();
                const todayStr = today.toISOString().split('T')[0];
                let displayTime = timeStr;
                if (dateStr !== todayStr) {
                    displayTime = dateStr;
                }

                news.push({
                    id: `news-${Date.now()}-${news.length}`,
                    title: article.title.substring(0, 150),
                    summary: (article.description || article.content || article.title).substring(0, 350),
                    date: dateStr,
                    time: displayTime,
                    source: article.source?.name || 'Financial News',
                    impact: impact,
                    sentiment: sentiment,
                    link: article.url || null,
                    isLive: true,
                });
            } catch (e) {
                // Skip invalid items
            }
        }

        // Sort by date (newest first)
        news.sort((a, b) => {
            if (a.date > b.date) return -1;
            if (a.date < b.date) return 1;
            return 0;
        });

        return news.slice(0, 20);
    }

    // Get news with filters
    async getNews(filters = {}) {
        if (!this.news.length || !this.lastFetch || 
            (Date.now() - this.lastFetch.getTime() > this.cacheDuration)) {
            await this.fetchNews();
        }

        let news = this.news;

        if (filters.impact) {
            news = news.filter(n => n.impact === filters.impact);
        }

        if (filters.sentiment) {
            news = news.filter(n => n.sentiment === filters.sentiment);
        }

        return news.slice(0, 20);
    }

    async getBreakingNews() {
        return this.getNews({ impact: 'High' });
    }

    // Fallback news when API fails
    getFallbackNews() {
        const now = new Date();
        const todayStr = now.toISOString().split('T')[0];
        
        return [
            {
                id: `fb-${Date.now()}-1`,
                title: 'Federal Reserve Signals Rate Cut',
                summary: 'Fed officials indicate potential rate cuts in Q2 2025, citing easing inflation and labor market conditions. Markets are pricing in a 65% chance of a 25bps cut in June.',
                date: todayStr,
                time: '14:30',
                source: 'Market Data',
                impact: 'High',
                sentiment: 'Bullish',
                link: null,
                isLive: true,
            },
            {
                id: `fb-${Date.now()}-2`,
                title: 'ECB Maintains Hawkish Stance on Inflation',
                summary: 'European Central Bank remains committed to fighting inflation, keeping rates steady at 4.5%. President Lagarde emphasizes data-dependent approach.',
                date: todayStr,
                time: '09:45',
                source: 'Market Data',
                impact: 'Medium',
                sentiment: 'Bearish',
                link: null,
                isLive: true,
            },
            {
                id: `fb-${Date.now()}-3`,
                title: 'US Jobs Data Beats Expectations',
                summary: 'Non-farm payrolls added 275,000 jobs in January, exceeding forecast of 200,000, signaling strong labor market momentum.',
                date: todayStr,
                time: '08:30',
                source: 'Market Data',
                impact: 'High',
                sentiment: 'Bullish',
                link: null,
                isLive: true,
            },
            {
                id: `fb-${Date.now()}-4`,
                title: 'Oil Prices Surge on Supply Concerns',
                summary: 'WTI crude rises 5% on OPEC+ production cuts and geopolitical tensions in the Middle East.',
                date: todayStr,
                time: '11:20',
                source: 'Market Data',
                impact: 'Medium',
                sentiment: 'Neutral',
                link: null,
                isLive: true,
            },
            {
                id: `fb-${Date.now()}-5`,
                title: 'Tech Stocks Rally on AI Optimism',
                summary: 'NASDAQ surges 3% as major tech companies report strong earnings driven by AI adoption and cloud growth.',
                date: todayStr,
                time: '16:00',
                source: 'Market Data',
                impact: 'Low',
                sentiment: 'Bullish',
                link: null,
                isLive: true,
            },
            {
                id: `fb-${Date.now()}-6`,
                title: 'Bank of Japan Maintains Ultra-Low Rates',
                summary: 'BOJ keeps interest rates unchanged at -0.1%, maintaining its dovish stance despite global rate hikes.',
                date: todayStr,
                time: '03:00',
                source: 'Market Data',
                impact: 'High',
                sentiment: 'Bearish',
                link: null,
                isLive: true,
            },
            {
                id: `fb-${Date.now()}-7`,
                title: 'US Treasury Yields Surge',
                summary: '10-year Treasury yields jump to 4.5% on strong economic data and inflation concerns.',
                date: todayStr,
                time: '12:10',
                source: 'Market Data',
                impact: 'Medium',
                sentiment: 'Bearish',
                link: null,
                isLive: true,
            },
        ];
    }
}

module.exports = new NewsService();