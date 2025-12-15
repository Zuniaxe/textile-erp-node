# 🧵 Textile ERP System (Real-time Edition)

![NodeJS](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=nodedotjs)
![Express](https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express)
![MariaDB](https://img.shields.io/badge/MariaDB-10.x-003545?style=for-the-badge&logo=mariadb)
![Socket.io](https://img.shields.io/badge/Socket.io-Realtime-ffffff?style=for-the-badge&logo=socketdotio)
![JWT](https://img.shields.io/badge/JWT-Auth-D9188F?style=for-the-badge&logo=jsonwebtokens)

> **Sistem Informasi Manajemen Tekstil Modern.**
> Aplikasi berbasis web untuk mengelola transaksi penjualan, piutang, stok, gaji karyawan, dan absensi secara real-time dan aman.

---

## 🌟 Fitur Unggulan

| Fitur | Deskripsi |
| :--- | :--- |
| ⚡ **Real-time Updates** | Data dashboard otomatis berubah di semua layar tanpa refresh (Socket.io). |
| 🔒 **Secure Auth** | Login aman menggunakan **JSON Web Token (JWT)**. |
| 💰 **Manajemen Transaksi** | Input penjualan Tunai & Pre-Order (PO). Fitur pelunasan piutang. |
| 🛡️ **Safety Lock** | Transaksi "Lunas" terkunci otomatis (tidak bisa dihapus) demi keamanan akuntansi. |
| 👥 **HRM System** | Kelola data karyawan, gaji pokok, dan rekap absensi harian. |
| 🖨️ **Export Laporan** | Download laporan Transaksi & Absensi ke **PDF** dan **Excel**. |

---

## 🛠️ Teknologi & Arsitektur

Project ini dibangun dengan **Architecture MVC (Model-View-Controller)** agar rapi, aman, dan mudah dikembangkan.

* **Backend:** Node.js, Express.js
* **Database:** MariaDB (MySQL Compatible)
* **Real-time:** Socket.io
* **Frontend:** Vanilla JS, CSS3 (Industrial UI Style)
* **Libraries:** `jsonwebtoken`, `dotenv`, `cors`, `jspdf`, `xlsx`

---

## 🚀 Panduan Instalasi Lengkap (Setup dari Awal)

Ikuti langkah-langkah ini secara berurutan untuk menjalankan project di komputer Anda.

### 1. Persiapan Sistem
Pastikan komputer Anda sudah terinstall tools berikut:
* **Node.js**: [Download Disini](https://nodejs.org/).
* **Git**: [Download Disini](https://git-scm.com/).
* **MariaDB / MySQL**: Pastikan service database sudah berjalan (XAMPP/Laragon/Native).

### 2. Clone Repository
Buka terminal (CMD / PowerShell / Bash) dan jalankan perintah ini untuk mengunduh source code:

```bash
git clone https://github.com/Zuniaxe/textile-erp-node.git
cd textile-erp-node
```` `

### 3. Install Library (Dependencies)
Install semua library yang diperlukan (Express, Socket.io, JWT, dll) secara otomatis dengan perintah:

```bash
npm init -y
npm install jsonwebtoken socket.io dotenv express mysql2 cors
```` `

### 4. Setup Database

Masuk ke database MariaDB/MySQL Anda (bisa lewat phpMyAdmin atau Terminal), lalu jalankan query berikut untuk membuat database dan tabel:

<details> <summary>🔻 <b>Klik disini untuk melihat Query SQL Database</b> (Copy & Paste)</summary>
CREATE DATABASE textile_erp;
USE textile_erp;

-- Tabel Users
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50),
    password VARCHAR(255)
);

-- Tabel Employees
CREATE TABLE employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    role VARCHAR(50),
    basic_salary DECIMAL(15, 0),
    status ENUM('Aktif', 'Non-Aktif') DEFAULT 'Aktif'
);

-- Tabel Attendance
CREATE TABLE attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT,
    date DATE,
    status ENUM('Hadir', 'Sakit', 'Izin', 'Alpha') DEFAULT 'Hadir',
    FOREIGN KEY (employee_id) REFERENCES employees(id)
);

-- Tabel Transactions
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100),
    item_name VARCHAR(255),
    quantity DECIMAL(10, 2),
    unit VARCHAR(20),
    price_per_unit DECIMAL(15, 0),
    total_price DECIMAL(15, 0),
    payment_type ENUM('Tunai', 'Pre-Order') DEFAULT 'Tunai',
    payment_status ENUM('Lunas', 'Belum Lunas') DEFAULT 'Lunas',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Akun Admin Default
INSERT INTO users (username, password) VALUES ('admin', 'admin123');
</details>

### 5. Konfigurasi Environment (.env)

Buat file baru bernama .env di dalam folder root project, lalu isi konfigurasi di bawah ini agar server bisa terhubung ke database:
```bash
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password_database_anda
DB_NAME=textile_erp
JWT_SECRET=rahasia_aman_anda
```` `

⚠️ Penting: Ubah password_database_anda sesuai dengan password database komputer Anda (kosongkan jika menggunakan XAMPP default).

### 6. Jalankan Aplikasi (Run)

Jalankan server dengan perintah:

```bash
node server.js
```` `

📂 Struktur Folder
textile-erp/
├── config/         # Konfigurasi Database
├── controllers/    # Logika Bisnis & Query SQL
├── middleware/     # Keamanan (Cek Token JWT)
├── routes/         # Alamat API (Endpoints)
├── public/         # Frontend (HTML, CSS, JS Client)
├── server.js       # Entry Point Server
└── .env            # Variabel Environment (Rahasia)


Made by Dika Juniar running on Arch Linux.