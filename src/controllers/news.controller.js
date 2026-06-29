const newsService = require('../services/news.service');

// @desc    Get all news
// @route   GET /api/news
// @access  Public
exports.getNews = async (req, res) => {
    try {
        const { impact, sentiment } = req.query;
        const news = await newsService.getNews({ impact, sentiment });

        res.status(200).json({
            success: true,
            data: {
                news,
                count: news.length,
                source: 'Multiple Sources',
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Get news error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch news'
        });
    }
};

// @desc    Get breaking news (high impact)
// @route   GET /api/news/breaking
// @access  Public
exports.getBreakingNews = async (req, res) => {
    try {
        const news = await newsService.getBreakingNews();

        res.status(200).json({
            success: true,
            data: {
                news,
                count: news.length,
                source: 'Multiple Sources',
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Get breaking news error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch breaking news'
        });
    }
};