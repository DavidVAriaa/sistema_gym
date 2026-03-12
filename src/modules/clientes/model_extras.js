const { getDb } = require('../../database/connection');

// --- CONTACTO EMERGENCIA ---
async function saveContactoEmergencia(id_cliente, data) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.get("SELECT id FROM contacto_emergencia WHERE id_cliente = ?", [id_cliente], (err, row) => {
            if (err) return reject(err);
            
            if (row) {
                // Update
                db.run("UPDATE contacto_emergencia SET nombre = ?, telefono = ?, parentesco = ? WHERE id_cliente = ?",
                    [data.nombre, data.telefono, data.parentesco, id_cliente], function(err) {
                        if (err) return reject(err);
                        resolve();
                    });
            } else {
                // Insert
                db.run("INSERT INTO contacto_emergencia (id_cliente, nombre, telefono, parentesco) VALUES (?, ?, ?, ?)",
                    [id_cliente, data.nombre, data.telefono, data.parentesco], function(err) {
                        if (err) return reject(err);
                        resolve();
                    });
            }
        });
    });
}

async function getContactoEmergencia(id_cliente) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.get("SELECT * FROM contacto_emergencia WHERE id_cliente = ?", [id_cliente], (err, row) => {
            if (err) return reject(err);
            resolve(row || null);
        });
    });
}

// --- INFORMACION MEDICA ---
async function saveInfoMedica(id_cliente, data) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.get("SELECT id FROM informacion_medica WHERE id_cliente = ?", [id_cliente], (err, row) => {
            if (err) return reject(err);
            
            if (row) {
                // Update
                db.run(`UPDATE informacion_medica SET 
                    lesiones = ?, enfermedades = ?, alergias = ?, medicamentos = ?, observaciones = ? 
                    WHERE id_cliente = ?`,
                    [data.lesiones, data.enfermedades, data.alergias, data.medicamentos, data.observaciones, id_cliente], 
                    function(err) {
                        if (err) return reject(err);
                        resolve();
                    });
            } else {
                // Insert
                db.run(`INSERT INTO informacion_medica 
                    (id_cliente, lesiones, enfermedades, alergias, medicamentos, observaciones) 
                    VALUES (?, ?, ?, ?, ?, ?)`,
                    [id_cliente, data.lesiones, data.enfermedades, data.alergias, data.medicamentos, data.observaciones], 
                    function(err) {
                        if (err) return reject(err);
                        resolve();
                    });
            }
        });
    });
}

async function getInfoMedica(id_cliente) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.get("SELECT * FROM informacion_medica WHERE id_cliente = ?", [id_cliente], (err, row) => {
            if (err) return reject(err);
            resolve(row || null);
        });
    });
}

module.exports = {
    saveContactoEmergencia,
    getContactoEmergencia,
    saveInfoMedica,
    getInfoMedica
};
