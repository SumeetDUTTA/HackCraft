const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    region: { type: String, required: true },
    topic: { type: String, required: true },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    message: { type: String, required: true },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
