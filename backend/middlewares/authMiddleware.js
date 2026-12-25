const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.authenticateUser = (req, res, next) => {
    let token = req.cookies.token;
    
    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
        token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
        return res.status(401).json({ error: "Unauthorized. No token provided." });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        req.user = { userId: decoded.userId, role: decoded.role };
        next();
    } catch (error) {
        return res.status(401).json({ error: "Unauthorized. Invalid or expired token." });
    }
};

// Check the role in the database, because the role inside an old token can be outdated
exports.requireAdmin = async (req, res, next) => {
    try {
        const user = req.user && await User.findById(req.user.userId);
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ error: "Forbidden. Admin access required." });
        }
        next();
    } catch (error) {
        console.error("Error checking admin:", error.message);
        res.status(500).json({ error: "Something went wrong on the server." });
    }
};
