const mongoose = require('mongoose');

const processedPostSchema = new mongoose.Schema({
    rawPostId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'RawPost',
        unique: true
    },
    translatedText: { type: String, required: true },
    sentiment: { type: String, enum: ['positive', 'neutral', 'negative'], required: true },
    topic: { type: String, required: true },
    state: { type: String },
    region: { type: String },
    locality: { type: String },
    
    // Detailed CV Analysis
    cv: {
        imageLabel: { type: String },
        imageMatchScore: { type: Number, default: 0 },
        imageVerified: { type: Boolean, default: false },
        authenticityScore: { type: Number, default: 1.0 }
    },

    // Geo Analysis
    geo: {
        lat: Number,
        lng: Number,
        geoVerified: { type: Boolean, default: false }
    },

    // Comprehensive Verification
    confidence: { type: Number, required: true, default: 0.5 },
    isVerified: { type: Boolean, default: false },
    verificationBreakdown: {
        sourceScore: Number,
        nlpScore: Number,
        imageScore: Number,
        geoScore: Number
    },

    imageUrl: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('ProcessedPost', processedPostSchema);
