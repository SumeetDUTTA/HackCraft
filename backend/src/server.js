const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Load env vars before importing modules that read process.env at module scope.
dotenv.config();

const connectDB = require('./config/db');
const { startCollectors } = require('./services/dataCollector');
const { startAIWorker } = require('./controllers/analyticsController');

// Connect to database
connectDB();
startCollectors();
startAIWorker();

const app = express();

// Middleware
// Middleware - Increase limit for images
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());
app.use(helmet({
    contentSecurityPolicy: false, // For easier dev with images
}));
app.use(morgan('dev'));

// Routes
const analyticsRoutes = require('./routes/analyticsRoutes');
app.use('/api/v1/analytics', analyticsRoutes);

// Test Route
app.get('/', (req, res) => {
    res.send('CivicSense AI API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));
