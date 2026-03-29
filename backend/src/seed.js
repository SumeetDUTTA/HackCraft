require('dotenv').config();
const mongoose = require('mongoose');
const RawPost = require('./models/RawPost');
const ProcessedPost = require('./models/ProcessedPost');
const Alert = require('./models/Alert');



async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await RawPost.deleteMany({});
        await ProcessedPost.deleteMany({});
        await Alert.deleteMany({});
        console.log('Database cleared successfully.');
        console.log('Seed completed: Database is ready for live data ingestion.');
        process.exit(0);
    } catch (error) {
        console.error('Seed failed:', error);
        process.exit(1);
    }
}

seed();
