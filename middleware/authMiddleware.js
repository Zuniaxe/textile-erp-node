const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'rahasia_default';

const verifyToken = (req, res, next) => {
    const header = req.headers['authorization'];
    if (!header) return res.status(403).json({ error: 'Akses Ditolak: Token Kosong' });

    const token = header.split(' ')[1]; // Bearer <token>
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ error: 'Token Invalid / Expired' });
        req.user = decoded;
        next();
    });
};

module.exports = verifyToken;