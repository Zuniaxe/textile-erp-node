require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

// --- SETUP SERVER ---
const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Middleware PENTING: Menyisipkan 'io' ke setiap request
// Agar controller bisa memanggil: req.io.emit()
app.use((req, res, next) => {
    req.io = io;
    next();
});

// --- ROUTES IMPORTS ---
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes'); 

// --- USE ROUTES ---
app.use('/api', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api', dashboardRoutes); 
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);

// --- SOCKET CONNECTION ---
io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);
});

// --- START SERVER ---
server.listen(PORT, () => {
    console.log(`🚀 Server Modular Berjalan di http://localhost:${PORT}`);
});