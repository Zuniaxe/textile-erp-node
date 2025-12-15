require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken'); // Library Token
const http = require('http');        // Server HTTP Native
const { Server } = require('socket.io'); // Library WebSocket

// --- SETUP SERVER & SOCKET ---
const app = express();
const server = http.createServer(app); // Bungkus Express dengan HTTP Server
const io = new Server(server);         // Pasang Socket.io di server

// Konfigurasi Environment
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'rahasia_tekstil_aman_123';

// Middleware
app.use(cors());
app.use(express.json()); // Agar bisa baca JSON dari body request
app.use(express.static(path.join(__dirname, 'public'))); // Folder Frontend

// --- KONEKSI DATABASE ---
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '', // Pastikan sesuai .env
    database: process.env.DB_NAME || 'textile_erp'
});

db.connect(err => {
    if (err) {
        console.error('❌ Database Error:', err.message);
        console.log('Saran: Cek file .env dan pastikan MariaDB sudah jalan.');
    } else {
        console.log('✅ Database Terhubung!');
    }
});

// --- MIDDLEWARE KEAMANAN (VERIFY TOKEN) ---
const verifyToken = (req, res, next) => {
    const header = req.headers['authorization'];
    if (!header) return res.status(403).json({ error: 'Akses Ditolak: Token Kosong' });

    const token = header.split(' ')[1]; // Format: "Bearer <token>"
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ error: 'Token Tidak Valid / Kedaluwarsa' });
        req.user = decoded; // Simpan info user di request
        next();
    });
};

// --- SOCKET.IO CONNECTION ---
io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);
});

// ==========================================
// API ROUTES
// ==========================================

// 1. LOGIN (Generate Token)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.query('SELECT * FROM users WHERE username=? AND password=?', [username, password], (err, result) => {
        if (err) return res.status(500).json(err);
        
        if (result.length > 0) {
            const user = result[0];
            // Buat Token (Berlaku 24 Jam)
            const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
            res.json({ success: true, token, username: user.username });
        } else {
            res.status(401).json({ success: false, message: 'Username atau Password Salah' });
        }
    });
});

// --- API TRANSAKSI (CRUD) ---

// Get List Transaksi
app.get('/api/transactions/list', verifyToken, (req, res) => {
    db.query('SELECT * FROM transactions ORDER BY created_at DESC LIMIT 20', (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
});

// Create Transaksi (Trigger Realtime)
app.post('/api/transactions', verifyToken, (req, res) => {
    const { customer, item, qty, unit, price, type } = req.body;
    const total = qty * price;
    const status = (type === 'Tunai') ? 'Lunas' : 'Belum Lunas';

    const sql = `INSERT INTO transactions (customer_name, item_name, quantity, unit, price_per_unit, total_price, payment_type, payment_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.query(sql, [customer, item, qty, unit, price, total, type, status], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        
        io.emit('refresh_data'); // 🔔 Info ke semua client
        res.json({ success: true });
    });
});

// Update Status Lunas (Trigger Realtime)
app.put('/api/transactions/:id/pay', verifyToken, (req, res) => {
    db.query('UPDATE transactions SET payment_status="Lunas" WHERE id=?', [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        
        io.emit('refresh_data'); // 🔔 Info ke semua client
        res.json({ success: true });
    });
});

// Delete Transaksi (Trigger Realtime)
app.delete('/api/transactions/:id', verifyToken, (req, res) => {
    db.query('DELETE FROM transactions WHERE id=?', [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        
        io.emit('refresh_data'); // 🔔 Info ke semua client
        res.json({ success: true });
    });
});

// --- API DATA STATISTIK (DASHBOARD) ---
app.get('/api/stats', verifyToken, (req, res) => {
    const q1 = "SELECT SUM(total_price) as omzet FROM transactions WHERE payment_status='Lunas'";
    const q2 = "SELECT SUM(total_price) as piutang FROM transactions WHERE payment_status='Belum Lunas'";
    const q3 = "SELECT COUNT(*) as hadir FROM attendance WHERE date = CURDATE() AND status='Hadir'";
    const q4 = "SELECT SUM(basic_salary) as gaji FROM employees WHERE status='Aktif'";

    // Menjalankan 4 query secara berurutan (Nested)
    db.query(q1, (e, r1) => {
        if(e) return res.status(500).json(e);
        db.query(q2, (e, r2) => {
            db.query(q3, (e, r3) => {
                db.query(q4, (e, r4) => {
                    res.json({
                        omzet: r1[0].omzet || 0,
                        piutang: r2[0].piutang || 0,
                        hadir: r3[0].hadir || 0,
                        gaji: r4[0].gaji || 0
                    });
                });
            });
        });
    });
});

// --- API KARYAWAN (CRUD) ---

// Get All Employees
app.get('/api/employees', verifyToken, (req, res) => {
    db.query('SELECT * FROM employees ORDER BY name ASC', (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
});

// Create Employee
app.post('/api/employees', verifyToken, (req, res) => {
    const { name, role, salary, status } = req.body;
    db.query('INSERT INTO employees (name, role, basic_salary, status) VALUES (?,?,?,?)', 
    [name, role, salary, status], (err) => {
        if (err) return res.status(500).json(err);
        io.emit('refresh_data'); // 🔔
        res.json({ success: true });
    });
});

// Update Employee
app.put('/api/employees/:id', verifyToken, (req, res) => {
    const { name, role, salary, status } = req.body;
    db.query('UPDATE employees SET name=?, role=?, basic_salary=?, status=? WHERE id=?', 
    [name, role, salary, status, req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        io.emit('refresh_data'); // 🔔
        res.json({ success: true });
    });
});

// Delete Employee
app.delete('/api/employees/:id', verifyToken, (req, res) => {
    db.query('DELETE FROM employees WHERE id=?', [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        io.emit('refresh_data'); // 🔔
        res.json({ success: true });
    });
});

// --- API ABSENSI (JOIN TABLE) ---
app.get('/api/attendance-list', verifyToken, (req, res) => {
    const sql = `
        SELECT a.date, a.status, e.name, e.role 
        FROM attendance a 
        JOIN employees e ON a.employee_id = e.id 
        ORDER BY a.date DESC LIMIT 50
    `;
    db.query(sql, (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
});

// ==========================================
// START SERVER
// ==========================================
// Penting: Gunakan server.listen (HTTP), BUKAN app.listen (Express)
server.listen(PORT, () => {
    console.log(`🚀 Server Realtime Berjalan di http://localhost:${PORT}`);
    console.log(`📡 Socket.io siap menerima koneksi.`);
});