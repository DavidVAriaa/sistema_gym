const { getDb } = require('../../database/connection');

// CREATE
async function createProducto(data) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.run(`INSERT INTO productos (nombre, precio, stock, estado) VALUES (?, ?, ?, 'activo')`, 
            [data.nombre, data.precio, data.stock || 0], function(err) {
            if (err) return reject(err);
            resolve(this.lastID);
        });
    });
}

// READ ALL
async function getAllProductos() {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.all("SELECT * FROM productos WHERE estado = 'activo' ORDER BY nombre ASC", [], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

async function getProductosInventario() {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.all("SELECT * FROM productos ORDER BY estado ASC, nombre ASC", [], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}


// UPDATE
async function updateProducto(id, data) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.run(`UPDATE productos SET nombre = ?, precio = ?, stock = ?, estado = ? WHERE id = ?`, 
            [data.nombre, data.precio, data.stock, data.estado, id], function(err) {
            if (err) return reject(err);
            resolve(this.changes);
        });
    });
}

// DELETE (Soft)
async function deleteProducto(id) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.run("UPDATE productos SET estado = 'inactivo' WHERE id = ?", [id], function(err) {
            if (err) return reject(err);
            resolve(this.changes);
        });
    });
}

// UPDATE STOCK
async function adjustStock(id, quantDifference) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        db.run("UPDATE productos SET stock = stock + ? WHERE id = ?", [quantDifference, id], function(err) {
            if (err) return reject(err);
            resolve(this.changes);
        });
    });
}

module.exports = {
    createProducto,
    getAllProductos,
    getProductosInventario,
    updateProducto,
    deleteProducto,
    adjustStock
};
