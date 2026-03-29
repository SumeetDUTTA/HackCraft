const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    code: {
        type: String,
        required: true,
        unique: true
    },
    head: {
        type: String,
        default: 'Not Assigned'
    },
    metrics: {
        totalSignals: { type: Number, default: 0 },
        activeAlerts: { type: Number, default: 0 },
        resolvedSignals: { type: Number, default: 0 },
        avgResponseTimeHrs: { type: Number, default: 0 }
    }
}, { timestamps: true });

module.exports = mongoose.model('Department', departmentSchema);
