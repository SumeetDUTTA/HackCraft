const RawPost = require('../models/RawPost');
const ProcessedPost = require('../models/ProcessedPost');
const Alert = require('../models/Alert');
const { upsertRawPost } = require('../services/rawPostIngestion');
const { analyzeComplaint } = require('../services/aiAgentService');

const AI_WORKER_INTERVAL_MS = Number(process.env.AI_WORKER_INTERVAL_MS || 10000);
const AI_WORKER_BATCH_SIZE = Number(process.env.AI_WORKER_BATCH_SIZE || 5);

const LOCATION_EQUIVALENTS = {
    mumbai: ['mumbai', 'mumbai city', 'mumbai suburban', 'navi mumbai'],
    'gautam buddha nagar': ['gautam buddha nagar', 'noida', 'greater noida'],
    noida: ['noida', 'greater noida', 'gautam buddha nagar'],
    delhi: ['delhi', 'new delhi'],
    bengaluru: ['bengaluru', 'bangalore', 'bengaluru urban'],
};

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getLocationTerms = (value) => {
    const normalized = String(value || '').trim().toLowerCase();
    if (!normalized) return [];
    return [...new Set([normalized, ...(LOCATION_EQUIVALENTS[normalized] || [])])];
};

const buildLocationRegexConditions = (fields, value) =>
    getLocationTerms(value).flatMap((term) =>
        fields.map((field) => ({
            [field]: { $regex: escapeRegex(term), $options: 'i' }
        }))
    );

const formatComplaintStatus = (raw, processed) => {
    if (raw.processingStatus === 'processed') {
        return processed?.isVerified ? 'Resolved' : 'Reopen';
    }

    if (raw.processingStatus === 'processing') {
        return 'In Progress';
    }

    if (raw.processingStatus === 'failed') {
        return 'Reopen';
    }

    return 'Pending';
};

const buildComplaintPayload = (raw, processed, relatedAlerts = []) => {
    const status = formatComplaintStatus(raw, processed);
    const createdAt = raw.createdAt || new Date();
    const updatedAt = processed?.updatedAt || raw.updatedAt || createdAt;
    const processedAt = raw.processedAt || processed?.updatedAt || null;
    const resolutionHours = processedAt ? Math.max(0, (new Date(processedAt) - new Date(createdAt)) / (1000 * 60 * 60)) : null;

    return {
        _id: raw._id,
        id: raw._id.toString(),
        title: raw.category ? `${raw.category.replace(/_/g, ' ')} complaint` : 'Citizen complaint',
        description: raw.text,
        text: raw.text,
        name: raw.name || 'Anonymous',
        source: raw.source,
        category: raw.category || 'general',
        topic: processed?.topic || raw.category || 'general',
        sentiment: processed?.sentiment || 'pending',
        confidence: processed?.confidence || 0,
        isVerified: Boolean(processed?.isVerified),
        status,
        processingStatus: raw.processingStatus,
        location: raw.location,
        state: raw.state || null,
        district: raw.district || null,
        locality: raw.locality || null,
        pincode: raw.pincode || null,
        imageUrl: processed?.imageUrl || raw.imageUrl || null,
        createdAt,
        updatedAt,
        processedAt,
        processingAttempts: raw.processingAttempts || 0,
        lastError: raw.lastError || null,
        resolutionHours,
        verificationBreakdown: processed?.verificationBreakdown || null,
        cv: processed?.cv || null,
        geo: processed?.geo || null,
        relatedAlerts: relatedAlerts.map((alert) => ({
            _id: alert._id,
            severity: alert.severity,
            message: alert.message,
            createdAt: alert.createdAt,
        })),
    };
};

const getFallbackSourceScore = (source) => {
    const sourceScores = {
        web_portal: 0.95,
        portal: 0.9,
        form: 0.85,
        news: 0.9,
        twitter: 0.75,
        reddit: 0.65,
    };

    return sourceScores[source] || 0.7;
};

// @desc    Submit a complaint from the web form
// @route   POST /api/v1/analytics/ingest
exports.ingestComplaint = async (req, res) => {
    try {
        const { text, location, name, category, source, state, district, pincode, locality } = req.body;
        if (!text) return res.status(400).json({ success: false, error: 'Text is required' });

        const derivedLocation = location || `${locality ? locality + ', ' : ''}${district || ''}${district && state ? ', ' : ''}${state || ''}${pincode ? ` (${pincode})` : ''}`.trim() || 'Unknown';

        const { rawPost, isNew } = await upsertRawPost({
            source: source || 'web_portal',
            text,
            location: derivedLocation,
            name,
            category,
            state,
            district,
            pincode,
            locality,
            imageUrl: req.body.imageUrl,
            processingStatus: 'queued',
        });

        res.status(isNew ? 201 : 200).json({
            success: true,
            deduplicated: !isNew,
            data: rawPost
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// Internal: send to AI service and store results
const processWithAI = async (rawPost) => {
    try {
        console.log(`[AI-Worker] Analyzing post ${rawPost._id} (Source: ${rawPost.source})`);
        const aiResult = await analyzeComplaint(rawPost);

        const sourceScore = aiResult.verification?.breakdown?.source_score ?? getFallbackSourceScore(rawPost.source);
        const nlpScore = aiResult.verification?.breakdown?.nlp_score ?? aiResult.nlp?.topic_confidence ?? 0;
        const imageScore = aiResult.verification?.breakdown?.image_score ?? aiResult.cv?.image_match_score ?? 0;
        const geoScore = aiResult.verification?.breakdown?.geo_score ?? (aiResult.geo?.geo_verified ? 0.9 : 0.4);
        const confidence = aiResult.verification?.confidence ?? 0.5;
        const isVerified = Boolean(aiResult.verification?.is_verified);
        const sentiment = aiResult.nlp?.sentiment || 'neutral';
        const topic = aiResult.nlp?.topic || rawPost.category || 'general';
        const region = aiResult.geo?.region || rawPost.district || rawPost.location || 'Unknown';
        const cvData = aiResult.cv?.skipped
            ? {
                imageLabel: null,
                imageMatchScore: 0,
                imageVerified: false,
                authenticityScore: 0,
            }
            : {
                imageLabel: aiResult.cv?.image_label || aiResult.cv?.imageLabel || null,
                imageMatchScore: aiResult.cv?.image_match_score ?? aiResult.cv?.imageMatchScore ?? 0,
                imageVerified: Boolean(aiResult.cv?.image_verified ?? aiResult.cv?.imageVerified),
                authenticityScore: aiResult.cv?.authenticity_score ?? aiResult.cv?.authenticityScore ?? 0,
            };
        const geoData = {
            lat: aiResult.geo?.latitude ?? null,
            lng: aiResult.geo?.longitude ?? null,
            geoVerified: Boolean(aiResult.geo?.geo_verified),
        };

        const processed = await ProcessedPost.findOneAndUpdate(
            { rawPostId: rawPost._id },
            {
                $set: {
                    translatedText: aiResult.text || rawPost.text,
                    sentiment,
                    topic,
                    state: rawPost.state,
                    region,
                    locality: rawPost.locality,
                    cv: cvData,
                    geo: geoData,
                    confidence,
                    isVerified,
                    verificationBreakdown: {
                        sourceScore,
                        nlpScore,
                        imageScore,
                        geoScore
                    },
                    imageUrl: rawPost.imageUrl
                }
            },
            {
                returnDocument: 'after',
                upsert: true,
                setDefaultsOnInsert: true,
            }
        );

        await RawPost.findByIdAndUpdate(rawPost._id, {
            isProcessed: true,
            processingStatus: 'processed',
            processedAt: new Date(),
            lastError: null
        });
        await checkAndCreateAlert(processed.region, processed.topic);

        console.log(`[AI-Worker] Verification Complete: ${processed._id} | Confidence: ${confidence.toFixed(2)} | Verified: ${isVerified}`);

    } catch (err) {
        await RawPost.findByIdAndUpdate(rawPost._id, {
            processingStatus: 'failed',
            lastError: err.message
        });
        console.error('Processing error:', err.message);
    }
};

const checkAndCreateAlert = async (region, topic) => {
    const count = await ProcessedPost.countDocuments({ region, topic, sentiment: 'negative' });
    if (count > 10) {
        const existing = await Alert.findOne({ region, topic, isActive: true });
        if (!existing) {
            await Alert.create({
                region, topic,
                severity: count > 50 ? 'critical' : count > 20 ? 'high' : 'medium',
                message: `${topic} complaints in ${region} have surged to ${count}`,
            });
        }
    }
};

// @desc    Get sentiment stats grouped by sentiment
// @route   GET /api/v1/analytics/sentiment
exports.getSentimentStats = async (req, res) => {
    try {
        const { state, district, locality } = req.query;
        let query = {};
        if (state) query.state = state;
        if (district) {
            const regionConditions = buildLocationRegexConditions(['region'], district);
            if (regionConditions.length) query.$or = regionConditions;
        }
        if (locality) query.locality = locality;

        const stats = await ProcessedPost.aggregate([
            { $match: query },
            { $group: { _id: '$sentiment', count: { $sum: 1 } } },
        ]);
        res.status(200).json({ success: true, data: stats });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get trending topics
// @route   GET /api/v1/analytics/trends
exports.getTrends = async (req, res) => {
    try {
        const { state, district, locality } = req.query;
        let query = {};
        if (state) query.state = state;
        if (district) {
            const regionConditions = buildLocationRegexConditions(['region'], district);
            if (regionConditions.length) query.$or = regionConditions;
        }
        if (locality) query.locality = locality;

        const trends = await ProcessedPost.aggregate([
            { $match: query },
            { $group: { _id: '$topic', count: { $sum: 1 }, avgConfidence: { $avg: '$confidence' } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
        ]);
        res.status(200).json({ success: true, data: trends });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get complaint heatmap by region
// @route   GET /api/v1/analytics/heatmap
exports.getHeatmapData = async (req, res) => {
    try {
        const { state, district, locality } = req.query;
        let query = {};
        if (state) query.state = state;
        if (district) {
            const regionConditions = buildLocationRegexConditions(['region'], district);
            if (regionConditions.length) query.$or = regionConditions;
        }
        if (locality) query.locality = locality;

        const data = await ProcessedPost.aggregate([
            { $match: query },
            { $group: { _id: { region: '$region', topic: '$topic', sentiment: '$sentiment' }, count: { $sum: 1 } } },
            { $sort: { count: -1 } },
        ]);
        res.status(200).json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get active alerts
// @route   GET /api/v1/analytics/alerts
exports.getAlerts = async (req, res) => {
    try {
        const { district, state } = req.query;
        let query = { isActive: true };
        if (district) {
            const regionConditions = buildLocationRegexConditions(['region'], district);
            if (regionConditions.length) query.$or = regionConditions;
        }
        if (state) query.state = state;

        const alerts = await Alert.find(query).sort({ createdAt: -1 }).limit(20);
        res.status(200).json({ success: true, data: alerts });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get recent processed posts feed
// @route   GET /api/v1/analytics/feed
exports.getRecentFeed = async (req, res) => {
    try {
        const { state, district, locality } = req.query;
        let query = {};
        if (state) query.state = state;
        if (district) {
            const regionConditions = buildLocationRegexConditions(['region'], district);
            if (regionConditions.length) query.$or = regionConditions;
        }
        if (locality) query.locality = locality;

        const feed = await ProcessedPost.find(query)
            .populate('rawPostId', 'source location name text category state district locality processingStatus processedAt createdAt imageUrl')
            .sort({ createdAt: -1 })
            .limit(50);
        res.status(200).json({ success: true, data: feed });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get joined complaint list for admin views
// @route   GET /api/v1/analytics/complaints
exports.getComplaints = async (req, res) => {
    try {
        const { district, state, search, month, year, limit } = req.query;
        const filters = [];

        if (district) {
            const districtConditions = buildLocationRegexConditions(['district', 'location'], district);
            if (districtConditions.length) filters.push({ $or: districtConditions });
        }

        if (state) {
            filters.push({ state: { $regex: escapeRegex(state), $options: 'i' } });
        }

        if (search) {
            const regex = new RegExp(search, 'i');
            filters.push({ $or: [
                { text: regex },
                { name: regex },
                { location: regex },
                { category: regex },
            ] });
        }

        if (month && year) {
            const start = new Date(Number(year), Number(month) - 1, 1);
            const end = new Date(Number(year), Number(month), 1);
            filters.push({ createdAt: { $gte: start, $lt: end } });
        } else if (year) {
            const start = new Date(Number(year), 0, 1);
            const end = new Date(Number(year) + 1, 0, 1);
            filters.push({ createdAt: { $gte: start, $lt: end } });
        }

        const rawQuery = filters.length ? { $and: filters } : {};

        const rows = await RawPost.find(rawQuery)
            .sort({ createdAt: -1 })
            .limit(Math.min(Number(limit) || 200, 500))
            .lean();

        const rawIds = rows.map((row) => row._id);
        const processedRows = await ProcessedPost.find({ rawPostId: { $in: rawIds } }).lean();
        const processedMap = new Map(processedRows.map((row) => [row.rawPostId.toString(), row]));

        const alertKeys = processedRows.map((row) => `${row.region || ''}::${row.topic || ''}`);
        const uniqueAlertQuery = [...new Set(alertKeys)]
            .map((key) => {
                const [region, topic] = key.split('::');
                return region && topic ? { region, topic, isActive: true } : null;
            })
            .filter(Boolean);

        const alerts = uniqueAlertQuery.length ? await Alert.find({ $or: uniqueAlertQuery }).lean() : [];
        const alertsMap = new Map();

        alerts.forEach((alert) => {
            const key = `${alert.region}::${alert.topic}`;
            const current = alertsMap.get(key) || [];
            current.push(alert);
            alertsMap.set(key, current);
        });

        const complaints = rows.map((raw) => {
            const processed = processedMap.get(raw._id.toString());
            const alertKey = processed ? `${processed.region || ''}::${processed.topic || ''}` : '';
            return buildComplaintPayload(raw, processed, alertsMap.get(alertKey) || []);
        });

        res.status(200).json({ success: true, data: complaints });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Get joined complaint detail
// @route   GET /api/v1/analytics/complaints/:id
exports.getComplaintDetail = async (req, res) => {
    try {
        const mongoose = require('mongoose');
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ success: false, error: 'Invalid Complaint ID format' });
        }

        const raw = await RawPost.findById(id).lean();
        if (!raw) {
            return res.status(404).json({ success: false, error: 'Complaint not found' });
        }

        const processed = await ProcessedPost.findOne({ rawPostId: raw._id }).lean();
        const relatedAlerts = processed
            ? await Alert.find({ region: processed.region, topic: processed.topic, isActive: true }).sort({ createdAt: -1 }).lean()
            : [];

        res.status(200).json({
            success: true,
            data: buildComplaintPayload(raw, processed, relatedAlerts),
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// Recurring worker to find unprocessed posts and send them to Sumeet's AI service
exports.startAIWorker = () => {
    setInterval(async () => {
        try {
            for (let index = 0; index < AI_WORKER_BATCH_SIZE; index += 1) {
                const post = await RawPost.findOneAndUpdate(
                    { processingStatus: 'queued', isProcessed: false },
                    {
                        $set: {
                            processingStatus: 'processing',
                            processingStartedAt: new Date(),
                        },
                        $inc: {
                            processingAttempts: 1
                        }
                    },
                    {
                        returnDocument: 'after',
                        sort: { createdAt: 1 }
                    }
                );

                if (!post) {
                    break;
                }

                console.log(`[AI-Worker] Processing leased post: ${post._id}`);
                await processWithAI(post);
            }
        } catch (err) {
            console.error('[AI-Worker] Error:', err.message);
        }
    }, AI_WORKER_INTERVAL_MS);
};

// @desc    Get status of a specific complaint
// @route   GET /api/v1/analytics/status/:id
exports.getComplaintStatus = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate ObjectId format
        const mongoose = require('mongoose');
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ success: false, error: 'Invalid Complaint ID format' });
        }

        const raw = await RawPost.findById(id);
        if (!raw) return res.status(404).json({ success: false, error: 'Complaint not found' });

        const processed = await ProcessedPost.findOne({ rawPostId: id });

        res.status(200).json({
            success: true,
            data: {
                _id: raw._id,
                id: raw._id.toString(),
                text: raw.text,
                translatedText: processed?.translatedText || raw.text,
                location: raw.location,
                region: processed?.region || raw.district || raw.location,
                isProcessed: raw.isProcessed,
                processingStatus: raw.processingStatus,
                createdAt: raw.createdAt,
                imageUrl: raw.imageUrl,
                topic: processed?.topic || raw.category || 'general',
                sentiment: processed?.sentiment || 'neutral',
                confidence: processed?.confidence || 0,
                isVerified: processed?.isVerified || false,
                verificationBreakdown: processed?.verificationBreakdown || null,
                cv: processed?.cv || null,
                geo: processed?.geo || null,
                analysis: processed ? {
                    topic: processed.topic,
                    sentiment: processed.sentiment,
                    confidence: processed.confidence,
                    isVerified: processed.isVerified,
                    breakdown: processed.verificationBreakdown,
                    geo: processed.geo,
                    cv: processed.cv,
                    status: processed.isVerified ? 'Intelligence Verified' : 'Integrity Check Failed'
                } : { status: 'Under AI Review' }
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
