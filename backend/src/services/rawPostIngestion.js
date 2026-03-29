const crypto = require('crypto');
const RawPost = require('../models/RawPost');

const COMPLAINT_KEYWORDS = {
    water: ['water', 'waterlogging', 'drain', 'drainage', 'sewage', 'flood', 'overflow', 'pipeline', 'leak'],
    roads: ['pothole', 'road', 'street', 'bridge', 'crack'],
    waste_management: ['garbage', 'trash', 'waste', 'dump', 'cleanliness'],
    electricity: ['power', 'electricity', 'street light', 'streetlight', 'blackout', 'voltage', 'transformer'],
    public_safety: ['hazard', 'dangerous', 'unsafe', 'accident'],
};

const LOCATION_KEYWORDS = [
    'mumbai',
    'delhi',
    'bangalore',
    'bengaluru',
    'chennai',
    'hyderabad',
    'ahmedabad',
    'ghaziabad',
    'pune',
    'kolkata',
];

const normalizeText = (value = '') => value.toLowerCase().replace(/\s+/g, ' ').trim();

const buildContentHash = ({ source, text, location }) => {
    const payload = `${source}|${normalizeText(text)}|${normalizeText(location)}`;
    return crypto.createHash('sha256').update(payload).digest('hex');
};

const scoreCandidate = ({ text = '', location = '', imageUrl = '' }) => {
    const haystack = `${normalizeText(text)} ${normalizeText(location)}`;
    const matchedKeywords = [];
    let score = 0;

    Object.values(COMPLAINT_KEYWORDS).forEach((keywords) => {
        keywords.forEach((keyword) => {
            if (haystack.includes(keyword)) {
                matchedKeywords.push(keyword);
                score += keyword.includes(' ') ? 1.5 : 2;
            }
        });
    });

    if (LOCATION_KEYWORDS.some((keyword) => haystack.includes(keyword))) {
        score += 2;
    }

    if (imageUrl) {
        score += 1;
    }

    if (haystack.includes('#')) {
        score += 0.5;
    }

    return {
        relevanceScore: Number(score.toFixed(2)),
        matchedKeywords: [...new Set(matchedKeywords)],
    };
};

const isRelevantCandidate = (candidate, minimumScore = Number(process.env.MIN_RELEVANCE_SCORE || 3)) => {
    const { relevanceScore } = scoreCandidate(candidate);
    return relevanceScore >= minimumScore;
};

const upsertRawPost = async (payload) => {
    const scored = scoreCandidate(payload);
    const contentHash = payload.contentHash || buildContentHash(payload);
    const query = payload.sourcePostId
        ? { source: payload.source, sourcePostId: payload.sourcePostId }
        : { source: payload.source, contentHash };

    const update = {
        $setOnInsert: {
            text: payload.text,
            source: payload.source,
            sourcePostId: payload.sourcePostId,
            contentHash,
            fetchedAt: payload.fetchedAt || new Date(),
            matchedKeywords: scored.matchedKeywords,
            relevanceScore: scored.relevanceScore,
            processingStatus: payload.processingStatus || 'queued',
            isProcessed: false,
        },
        $set: {
            imageUrl: payload.imageUrl,
            location: payload.location,
            category: payload.category || 'other',
            state: payload.state,
            district: payload.district,
            pincode: payload.pincode,
            locality: payload.locality,
            sourceUrl: payload.sourceUrl,
            lastError: undefined,
        }
    };

    const doc = await RawPost.findOneAndUpdate(query, update, {
        returnDocument: 'after',
        upsert: true,
        setDefaultsOnInsert: true,
    });

    return {
        rawPost: doc,
        isNew: doc.createdAt && doc.updatedAt && doc.createdAt.getTime() === doc.updatedAt.getTime(),
        relevanceScore: scored.relevanceScore,
        matchedKeywords: scored.matchedKeywords,
    };
};

module.exports = {
    COMPLAINT_KEYWORDS,
    LOCATION_KEYWORDS,
    buildContentHash,
    isRelevantCandidate,
    normalizeText,
    scoreCandidate,
    upsertRawPost,
};
