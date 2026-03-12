const { getDb } = require('../../database/connection');

// CREATE SALE RECORD AND DETAILS
// In a real production app we'd use transactions, 
// using SQLite's BEGIN TRANSACTION ... COMMIT structure.
async function createVenta(data) {
    const db = getDb();
    return new Promise((resolve, reject) => {
        
        db.serialize(() => {
            db.run("BEGIN TRANSACTION");
            
            // 1. Insert Core Sale
            const insertVentaQuery = `INSERT INTO ventas (id_cliente, total, fecha, estado) VALUES (?, ?, ?, 'completada')`;
            db.run(insertVentaQuery, [data.id_cliente, data.total, data.fecha], function(err) {
                if (err) {
                    db.run("ROLLBACK");
                    return reject(err);
                }
                
                const id_venta = this.lastID;

                // 2. Insert Details and Update Stock
                const stmtDetalle = db.prepare("INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)");
                const stmtStock = db.prepare("UPDATE productos SET stock = stock - ? WHERE id = ?");
                
                let hasError = false;

                for (const item of data.detalles) {
                    // Check stock if needed (omitted for MVP speed, assuming UI validated)
                    stmtDetalle.run([id_venta, item.id_producto, item.cantidad, item.precio, item.subtotal], (err) => {
                        if(err) hasError = true;
                    });
                    
                    stmtStock.run([item.cantidad, item.id_producto], (err) => {
                        if(err) hasError = true;
                    });
                }
                
                stmtDetalle.finalize();
                stmtStock.finalize();

                if(hasError) {
                    db.run("ROLLBACK");
                    return reject(new Error('Error insertando detalles'));
                }

                // 3. Update Daily Summary
                // Using similar UPSERT logic as Memberships 
                db.get("SELECT id FROM cuadre_diario WHERE fecha = ?", [data.fecha], (err, row) => {
                    if (err) { db.run("ROLLBACK"); return reject(err); }

                    if (row) {
                        db.run("UPDATE cuadre_diario SET total_ventas = total_ventas + ?, total_productos = total_productos + ?, balance = balance + ? WHERE fecha = ?", 
                            [data.total, data.total_items, data.total, data.fecha], (err) => {
                                if(err) { db.run("ROLLBACK"); return reject(err); }
                                db.run("COMMIT");
                                resolve(id_venta);
                            });
                    } else {
                        db.run("INSERT INTO cuadre_diario (fecha, total_ventas, total_productos, balance) VALUES (?, ?, ?, ?)", 
                            [data.fecha, data.total, data.total_items, data.total], (err) => {
                                if(err) { db.run("ROLLBACK"); return reject(err); }
                                db.run("COMMIT");
                                resolve(id_venta);
                            });
                    }
                });
            });
            
        }); // serialize
    });
}


// READ ALL
async function getAllVentas() {
    return new Promise((resolve, reject) => {
        const db = getDb();
        const query = `
            SELECT v.*, c.nombre as cliente_nombre 
            FROM ventas v 
            LEFT JOIN clientes c ON v.id_cliente = c.id
            ORDER BY v.fecha DESC, v.id DESC
        `;
        db.all(query, [], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

// READ DETAILS BY ID
async function getVentaDetails(id_venta) {
    return new Promise((resolve, reject) => {
        const db = getDb();
        const query = `
            SELECT dv.*, p.nombre as producto_nombre 
            FROM detalle_venta dv
            JOIN productos p ON dv.id_producto = p.id
            WHERE dv.id_venta = ?
        `;
        db.all(query, [id_venta], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

module.exports = {
    createVenta,
    getAllVentas,
    getVentaDetails
};
