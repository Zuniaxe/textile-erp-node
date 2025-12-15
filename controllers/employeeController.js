const db = require('../config/database');

// --- KARYAWAN ---
exports.getAll = (req, res) => {
    db.query('SELECT * FROM employees ORDER BY name ASC', (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
};

exports.createEmployee = (req, res) => {
    const { name, role, salary, status } = req.body;
    db.query('INSERT INTO employees (name, role, basic_salary, status) VALUES (?,?,?,?)', [name, role, salary, status], (err) => {
        if (err) return res.status(500).json(err);
        req.io.emit('refresh_data');
        res.json({ success: true });
    });
};

exports.updateEmployee = (req, res) => {
    const { name, role, salary, status } = req.body;
    db.query('UPDATE employees SET name=?, role=?, basic_salary=?, status=? WHERE id=?', [name, role, salary, status, req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        req.io.emit('refresh_data');
        res.json({ success: true });
    });
};

exports.deleteEmployee = (req, res) => {
    db.query('DELETE FROM employees WHERE id=?', [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        req.io.emit('refresh_data');
        res.json({ success: true });
    });
};

// --- ABSENSI ---
exports.getAttendanceList = (req, res) => {
    const sql = `SELECT a.date, a.status, e.name, e.role FROM attendance a JOIN employees e ON a.employee_id = e.id ORDER BY a.date DESC LIMIT 50`;
    db.query(sql, (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
};