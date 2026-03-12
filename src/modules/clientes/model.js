const { getDb } = require('../../database/connection');

// CREATE
async function createCliente(clienteData) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        const query = `INSERT INTO clientes (nombre, cedula, telefono, direccion, sexo, fecha_nacimiento, fecha_registro, estado)
                       VALUES (?, ?, ?, ?, ?, ?, ?, 'activo')`;
        db.run(query, [
            clienteData.nombre, 
            clienteData.cedula,
            clienteData.telefono,
            clienteData.direccion,
            clienteData.sexo,
            clienteData.fecha_nacimiento,
            new Date().toISOString().split('T')[0] // current date
        ], function(err) {
            if (err) return reject(err);
            resolve(this.lastID); 
        });
    });
}

// READ ALL
async function getAllClientes() {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.all("SELECT * FROM clientes ORDER BY nombre ASC", [], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

// READ ONE
async function getClienteById(id) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.get("SELECT * FROM clientes WHERE id = ?", [id], (err, row) => {
            if (err) return reject(err);
            resolve(row);
        });
    });
}

// UPDATE
async function updateCliente(id, clienteData) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        const query = `UPDATE clientes SET 
            nombre = ?, cedula = ?, telefono = ?, direccion = ?, sexo = ?, fecha_nacimiento = ?, estado = ?
            WHERE id = ?`;
        db.run(query, [
            clienteData.nombre, clienteData.cedula, clienteData.telefono, 
            clienteData.direccion, clienteData.sexo, clienteData.fecha_nacimiento, 
            clienteData.estado, id
        ], function(err) {
            if (err) return reject(err);
            resolve();
        });
    });
}

// DELETE
async function softDeleteCliente(id) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.run("UPDATE clientes SET estado = 'inactivo' WHERE id = ?", [id], function(err) {
            if (err) return reject(err);
            resolve();
        });
    });
}

module.exports = {
    createCliente,
    getAllClientes,
    getClienteById,
    updateCliente,
    softDeleteCliente
};
