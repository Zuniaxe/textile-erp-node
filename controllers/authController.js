const db = require('../config/database');
const jwt = require('jsonwebtoken');
require('dotenv').config();

exports.login = (req, res) => {
    const { username, password } = req.body;
    db.query('SELECT * FROM users WHERE username=? AND password=?', [username, password], (err, result) => {
        if (err) return res.status(500).json(err);
        
        if (result.length > 0) {
            const user = result[0];
            const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '24h' });
            res.json({ success: true, token, username: user.username });
        } else {
            res.status(401).json({ success: false, message: 'Login Gagal' });
        }
    });
};