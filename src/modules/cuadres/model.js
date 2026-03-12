const { getDb } = require('../../database/connection');

// We combine both daily and monthly in the same module structure since they're tightly related reports

// --- DAILY SUMMARY ---

// Get specific day (or today)
async function getCuadreDiario(fecha) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.get("SELECT * FROM cuadre_diario WHERE fecha = ?", [fecha], (err, row) => {
            if (err) return reject(err);
            
            // If doesn't exist yet, return a blank slate
            const defaultEmpty = {
                fecha: fecha,
                total_ventas: 0,
                total_membresias: 0,
                total_productos: 0,
                total_entrenadores: 0,
                balance: 0
            };
            
            resolve(row || defaultEmpty);
        });
    });
}

// Get all daily summaries for history
async function getHistorialDiario(limit = 30) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.all("SELECT * FROM cuadre_diario ORDER BY fecha DESC LIMIT ?", [limit], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}


// --- MONTHLY SUMMARY ---

// Generate or update monthly summary based on daily entries
async function generateCuadreMensual(mes, anio) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        const likeString = `${anio}-${mes.toString().padStart(2, '0')}-%`;
        
        db.get(`
            SELECT 
                SUM(total_ventas) as m_ventas,
                SUM(total_membresias) as m_membresias,
                SUM(total_entrenadores) as m_entrenadores,
                SUM(balance) as m_balance
            FROM cuadre_diario 
            WHERE fecha LIKE ?
        `, [likeString], (err, sumRow) => {
            if (err) return reject(err);
            
            const total = {
                mes: mes,
                anio: anio,
                total_ingresos: (sumRow.m_ventas || 0) + (sumRow.m_membresias || 0),
                total_egresos: sumRow.m_entrenadores || 0,
                balance_neto: sumRow.m_balance || 0
            };

            // Upsert Monthly Record
            db.get("SELECT id FROM cuadre_mensual WHERE mes = ? AND anio = ?", [mes, anio], (err, exist) => {
                if (err) return reject(err);
                
                if (exist) {
                    db.run(`UPDATE cuadre_mensual SET total_ingresos = ?, total_egresos = ?, balance_neto = ? 
                            WHERE mes = ? AND anio = ?`,
                        [total.total_ingresos, total.total_egresos, total.balance_neto, mes, anio], (err) => {
                            if (err) return reject(err);
                            resolve(total);
                        });
                } else {
                    db.run(`INSERT INTO cuadre_mensual (mes, anio, total_ingresos, total_egresos, balance_neto) 
                            VALUES (?, ?, ?, ?, ?)`,
                        [mes, anio, total.total_ingresos, total.total_egresos, total.balance_neto], (err) => {
                            if (err) return reject(err);
                            resolve(total);
                        });
                }
            });
        });
    });
}

async function getHistorialMensual() {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.all("SELECT * FROM cuadre_mensual ORDER BY anio DESC, mes DESC", [], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}


module.exports = {
    getCuadreDiario,
    getHistorialDiario,
    generateCuadreMensual,
    getHistorialMensual
};
