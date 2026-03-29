const mongoose = require('mongoose');

const rawPostSchema = new mongoose.Schema({
    source: {
        type: String,
        enum: ['twitter', 'reddit', 'news', 'portal', 'form', 'web_portal'],
        required: true
    },
    sourcePostId: {
        type: String,
        trim: true
    },
    sourceUrl: {
        type: String,
        trim: true
    },
    contentHash: {
        type: String,
        trim: true
    },
    name: {
        type: String,
        default: 'Anonymous'
    },
    category: {
        type: String,
        default: 'other'
    },
    text: {
        type: String,
        required: true
    },
    language: {
        type: String,
        default: 'unknown'
    },
    location: {
        type: String,
        required: true
    },
    state: {
        type: String
    },
    district: {
        type: String
    },
    pincode: {
        type: String
    },
    locality: {
        type: String
    },
    imageUrl: {
        type: String
    },
    matchedKeywords: {
        type: [String],
        default: []
    },
    relevanceScore: {
        type: Number,
        default: 0
    },
    fetchedAt: {
        type: Date,
        default: Date.now
    },
    isProcessed: {
        type: Boolean,
        default: false
    },
    processingStatus: {
        type: String,
        enum: ['queued', 'processing', 'processed', 'failed'],
        default: 'queued'
    },
    processingAttempts: {
        type: Number,
        default: 0
    },
    processingStartedAt: {
        type: Date
    },
    processedAt: {
        type: Date
    },
    lastError: {
        type: String
    },
}, { timestamps: true });

rawPostSchema.index(
    { source: 1, sourcePostId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            sourcePostId: { $exists: true, $type: 'string' }
        }
    }
);

rawPostSchema.index(
    { source: 1, contentHash: 1 },
    {
        unique: true,
        partialFilterExpression: {
            contentHash: { $exists: true, $type: 'string' }
        }
    }
);

rawPostSchema.index({ processingStatus: 1, createdAt: 1 });

module.exports = mongoose.model('RawPost', rawPostSchema);
