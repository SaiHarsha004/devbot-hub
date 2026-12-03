require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const connectDB = require('./src/config/db');

// Import routes
const authRoutes = require('./src/routes/auth.routes');
const questionRoutes = require('./src/routes/question.routes');
const answerRoutes = require('./src/routes/answer.routes');
const voteRoutes = require('./src/routes/vote.routes');

const errorHandler = require('./src/middleware/error.middleware');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// ─── Rate Limiting ───────────────────────────────────────────────────────────

// Global API limiter: 100 requests per 15 minutes in production, 1000 in dev
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === 'production' ? 100 : 1000,
    message: { success: false, message: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
if (process.env.NODE_ENV !== 'test') {
    app.use('/api', apiLimiter);
    const authLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 10,
        message: { error: 'Too many auth attempts. Please try again later.' },
        standardHeaders: true,
        legacyHeaders: false,
    });
    app.use('/api/auth/login', authLimiter);
    app.use('/api/auth/register', authLimiter);
}

// ─────────────────────────────────────────────────────────────────────────────

// Connect to MongoDB
connectDB();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/answers', answerRoutes);
app.use('/api/votes', voteRoutes);

// Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        database: 'connected'
    });
});

// 404 Handler Middleware
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint NOT FOUND'
    });
});

// Global Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
