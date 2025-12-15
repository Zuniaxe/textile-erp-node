const db = require('../config/database');

exports.getStats = (req, res) => {
    const q1 = "SELECT SUM(total_price) as omzet FROM transactions WHERE payment_status='Lunas'";
    const q2 = "SELECT SUM(total_price) as piutang FROM transactions WHERE payment_status='Belum Lunas'";
    const q3 = "SELECT COUNT(*) as hadir FROM attendance WHERE date = CURDATE() AND status='Hadir'";
    const q4 = "SELECT SUM(basic_salary) as gaji FROM employees WHERE status='Aktif'";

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
};