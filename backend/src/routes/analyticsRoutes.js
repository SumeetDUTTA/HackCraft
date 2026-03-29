const express = require('express');
const router = express.Router();
const {
    ingestComplaint,
    getSentimentStats,
    getTrends,
    getHeatmapData,
    getAlerts,
    getRecentFeed,
    getComplaints,
    getComplaintDetail,
    getComplaintStatus,
} = require('../controllers/analyticsController');

router.post('/ingest', ingestComplaint);
router.get('/sentiment', getSentimentStats);
router.get('/trends', getTrends);
router.get('/heatmap', getHeatmapData);
router.get('/alerts', getAlerts);
router.get('/feed', getRecentFeed);
router.get('/complaints', getComplaints);
router.get('/complaints/:id', getComplaintDetail);
router.get('/status/:id', getComplaintStatus);
router.get('/public-stats', async (req, res) => {
    try {
        const total = await require('../models/RawPost').countDocuments();
        const topIssues = await require('../models/ProcessedPost').aggregate([
            { $group: { _id: '$topic', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 3 }
        ]);
        res.json({ success: true, total, topIssues });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
