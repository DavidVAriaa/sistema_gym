const { getDb } = require('../../database/connection');

// READ ALL Active & History (per client or global)
async function getMembresias(filtro = 'todas') {
    return new Promise((resolve, reject) => {
        const db = getDb();
        let query = `
            SELECT m.*, c.nombre as cliente_nombre, c.cedula as cliente_cedula 
            FROM membresias m 
            JOIN clientes c ON m.id_cliente = c.id
        `;
        
        if (filtro === 'activas') query += " WHERE m.estado = 'activa'";
        if (filtro === 'vencidas') query += " WHERE m.estado = 'vencida'";
        
        query += " ORDER BY m.fecha_fin ASC";

        db.all(query, [], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

async function getMembresiasByCliente(id_cliente) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.all("SELECT * FROM membresias WHERE id_cliente = ? ORDER BY fecha_fin DESC", [id_cliente], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

// CREATE / RENEW
async function createMembresia(data) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        const query = `INSERT INTO membresias (id_cliente, tipo, fecha_inicio, fecha_fin, precio, estado) 
                       VALUES (?, ?, ?, ?, ?, 'activa')`;
        db.run(query, [data.id_cliente, data.tipo, data.fecha_inicio, data.fecha_fin, data.precio], function(err) {
            if (err) return reject(err);
            resolve(this.lastID);
        });
    });
}

// UPDATE STATUS (Cron/Check replacement)
async function updateMembresiasStatus(currentDateStr) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.run("UPDATE membresias SET estado = 'vencida' WHERE fecha_fin < ? AND estado = 'activa'", [currentDateStr], function(err) {
            if (err) return reject(err);
            resolve(this.changes);
        });
    });
}

// RECORD DAILY STATS (Helper inside membership creation)
async function sumToCuadreDiario(fecha, monto) {
    // We will do an UPSERT logic for daily summary
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.get("SELECT id FROM cuadre_diario WHERE fecha = ?", [fecha], (err, row) => {
            if (err) return reject(err);
            if (row) {
                db.run("UPDATE cuadre_diario SET total_membresias = total_membresias + ?, balance = balance + ? WHERE fecha = ?", 
                    [monto, monto, fecha], err => err ? reject(err) : resolve());
            } else {
                db.run("INSERT INTO cuadre_diario (fecha, total_membresias, balance) VALUES (?, ?, ?)", 
                    [fecha, monto, monto], err => err ? reject(err) : resolve());
            }
        });
    });
}

module.exports = {
    getMembresias,
    getMembresiasByCliente,
    createMembresia,
    updateMembresiasStatus,
    sumToCuadreDiario
};
