const db = require('../config/database');

exports.getList = (req, res) => {
    db.query('SELECT * FROM transactions ORDER BY created_at DESC LIMIT 20', (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
};

exports.createTransaction = (req, res) => {
    const { customer, item, qty, unit, price, type } = req.body;
    const total = qty * price;
    const status = (type === 'Tunai') ? 'Lunas' : 'Belum Lunas';
    const sql = `INSERT INTO transactions (customer_name, item_name, quantity, unit, price_per_unit, total_price, payment_type, payment_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    db.query(sql, [customer, item, qty, unit, price, total, type, status], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        req.io.emit('refresh_data'); // REALTIME TRIGGER
        res.json({ success: true });
    });
};

exports.payTransaction = (req, res) => {
    db.query('UPDATE transactions SET payment_status="Lunas" WHERE id=?', [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        req.io.emit('refresh_data'); // REALTIME TRIGGER
        res.json({ success: true });
    });
};

exports.deleteTransaction = (req, res) => {
    db.query('DELETE FROM transactions WHERE id=?', [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        req.io.emit('refresh_data'); // REALTIME TRIGGER
        res.json({ success: true });
    });
};