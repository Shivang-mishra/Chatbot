require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const conversationRoutes = require('./routes/conversationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const chatRoutes = require('./routes/chatRoutes');

const authMiddleware = require('./middlewares/authMiddleware');
const { apiLimiter } = require('./middlewares/rateLimiter');

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not defined in environment variables.');
    process.exit(1);
}

const app = express();

app.set('trust proxy', 1);

const PORT = process.env.PORT || 5001;

connectDB();

const allowedOrigins = process.env.FRONTEND_URL
    ? [process.env.FRONTEND_URL]
    : ['http://localhost:5173', 'http://localhost:5174'];

app.use(
    cors({
        origin: allowedOrigins,
        credentials: true
    })
);

app.use(helmet());
app.use(express.json({ limit: '300kb' }));
app.use(cookieParser());

// Express 5 leaves req.body undefined when no JSON is sent
app.use((req, res, next) => {
    req.body = req.body || {};
    next();
});

// Block requests that change data when they come from another website (CSRF)
app.use((req, res, next) => {
    const origin = req.headers.origin;
    const isReadOnly = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    if (!isReadOnly && origin && !allowedOrigins.includes(origin)) {
        return res.status(403).json({ error: "Request origin is not allowed." });
    }
    next();
});

app.use('/api', apiLimiter);

app.use('/api/auth', authRoutes);
app.use(
    '/api/conversations',
    authMiddleware.authenticateUser,
    conversationRoutes
);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
    res.status(404).json({ error: "Route not found." });
});

app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.status || 500;
    if (status >= 500) console.error("Server error:", err.message);
    res.status(status).json({ error: status >= 500 ? "Something went wrong on the server." : "Invalid request." });
});

app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});