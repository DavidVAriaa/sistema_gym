const { getDb } = require('../../database/connection');

// CREATE
async function createEntrenador(data) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        const query = `INSERT INTO entrenadores (nombre, cedula, telefono, porcentaje_pago, estado) 
                       VALUES (?, ?, ?, ?, 'activo')`;
        db.run(query, [data.nombre, data.cedula, data.telefono, data.porcentaje_pago || 0], function(err) {
            if (err) return reject(err);
            resolve(this.lastID);
        });
    });
}

// READ ALL
async function getAllEntrenadores() {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.all("SELECT * FROM entrenadores WHERE estado = 'activo' ORDER BY nombre ASC", [], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

// UPDATE
async function updateEntrenador(id, data) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        const query = `UPDATE entrenadores SET nombre = ?, cedula = ?, telefono = ?, porcentaje_pago = ?, estado = ? WHERE id = ?`;
        db.run(query, [data.nombre, data.cedula, data.telefono, data.porcentaje_pago, data.estado, id], function(err) {
            if (err) return reject(err);
            resolve(this.changes);
        });
    });
}

// DELETE (Soft)
async function deleteEntrenador(id) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.run("UPDATE entrenadores SET estado = 'inactivo' WHERE id = ?", [id], function(err) {
            if (err) return reject(err);
            resolve(this.changes);
        });
    });
}

// --- PAYMENTS ---

// Register a payment to a trainer
async function registerPayment(data) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        
        db.serialize(() => {
            db.run("BEGIN TRANSACTION");
            
            const q = `INSERT INTO pagos_entrenador (id_entrenador, monto, fecha, descripcion) VALUES (?, ?, ?, ?)`;
            db.run(q, [data.id_entrenador, data.monto, data.fecha, data.descripcion], function(err) {
                if (err) { db.run("ROLLBACK"); return reject(err); }
                
                const id_pago = this.lastID;

                // Update daily summary for expenses (entrenadores payments are subtracted)
                db.get("SELECT id FROM cuadre_diario WHERE fecha = ?", [data.fecha], (err, row) => {
                    if (err) { db.run("ROLLBACK"); return reject(err); }

                    if (row) {
                        db.run("UPDATE cuadre_diario SET total_entrenadores = total_entrenadores + ?, balance = balance - ? WHERE fecha = ?", 
                            [data.monto, data.monto, data.fecha], (err) => {
                                if(err) { db.run("ROLLBACK"); return reject(err); }
                                db.run("COMMIT");
                                resolve(id_pago);
                            });
                    } else {
                        // Negative balance if it's the first thing of the day
                        db.run("INSERT INTO cuadre_diario (fecha, total_entrenadores, balance) VALUES (?, ?, ?)", 
                            [data.fecha, data.monto, -data.monto], (err) => {
                                if(err) { db.run("ROLLBACK"); return reject(err); }
                                db.run("COMMIT");
                                resolve(id_pago);
                            });
                    }
                });
            });
        });
    });
}

// Get Payments by trainer
async function getPaymentsByEntrenador(id_entrenador) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.all("SELECT * FROM pagos_entrenador WHERE id_entrenador = ? ORDER BY fecha DESC", [id_entrenador], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

// Assinging Clients to Trainers (Optional intermediate table, or just a direct field)
// We will skip explicit assignment in the schema for MVP unless necessary.
// We can use the payment registration manually applying the percentage.

module.exports = {
    createEntrenador,
    getAllEntrenadores,
    updateEntrenador,
    deleteEntrenador,
    registerPayment,
    getPaymentsByEntrenador
};
