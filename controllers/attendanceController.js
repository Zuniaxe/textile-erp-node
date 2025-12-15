const db = require('../config/database');

// 1. GET ALL (Join dengan tabel employees untuk dapat nama)
exports.getAll = (req, res) => {
    const sql = `
        SELECT a.id, a.date, a.status, a.employee_id, e.name, e.role 
        FROM attendance a 
        JOIN employees e ON a.employee_id = e.id 
        ORDER BY a.date DESC, a.id DESC LIMIT 100
    `;
    db.query(sql, (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
};

// 2. CREATE (Absen Baru)
exports.create = (req, res) => {
    const { employee_id, date, status } = req.body;
    
    // Cek duplikasi (Opsional: Agar 1 orang tidak absen 2x sehari)
    const checkSql = 'SELECT * FROM attendance WHERE employee_id = ? AND date = ?';
    db.query(checkSql, [employee_id, date], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.length > 0) return res.status(400).json({ error: 'Karyawan ini sudah diabsen pada tanggal tersebut!' });

        const sql = 'INSERT INTO attendance (employee_id, date, status) VALUES (?, ?, ?)';
        db.query(sql, [employee_id, date, status], (err) => {
            if (err) return res.status(500).json(err);
            req.io.emit('refresh_data'); // Realtime update
            res.json({ success: true });
        });
    });
};

// 3. UPDATE (Ganti Status: Misal dari Alpha ke Hadir)
exports.update = (req, res) => {
    const { status } = req.body;
    const sql = 'UPDATE attendance SET status = ? WHERE id = ?';
    db.query(sql, [status, req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        req.io.emit('refresh_data');
        res.json({ success: true });
    });
};

// 4. DELETE (Hapus Absen)
exports.delete = (req, res) => {
    const sql = 'DELETE FROM attendance WHERE id = ?';
    db.query(sql, [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        req.io.emit('refresh_data');
        res.json({ success: true });
    });
};