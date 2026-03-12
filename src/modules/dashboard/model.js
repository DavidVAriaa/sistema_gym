const { getDb } = require('../../database/connection');

// Get all required stats for dashboard
async function getDashboardStats() {
    return new Promise((resolve, reject) => {
        const db = getDb();
        const stats = {
            clientesActivos: 0,
            ventasDelDia: 0,
            membresiasVencidas: 0,
            membresiasPorVencer: 0,
            totalMes: 0
        };

        const today = new Date().toISOString().split('T')[0];
        
        // 1. Clientes Activos
        db.get("SELECT COUNT(*) as count FROM clientes WHERE estado = 'activo'", (err, row) => {
            if (err) return reject(err);
            stats.clientesActivos = row.count;

            // 2. Ventas del Día
            db.get("SELECT SUM(total) as total FROM ventas WHERE date(fecha) = date(?)", [today], (err, row) => {
                if (err) return reject(err);
                stats.ventasDelDia = row.total || 0;

                // 3. Membresías vencidas
                // Here we assume fecha_fin < today and estado = 'activa' should be updated but for now we query them
                db.get("SELECT COUNT(*) as count FROM membresias WHERE date(fecha_fin) < date(?) AND estado = 'activa'", [today], (err, row) => {
                    if (err) return reject(err);
                    stats.membresiasVencidas = row.count;

                    // 4. Membresías por vencer en 5 días
                    const in5Days = new Date();
                    in5Days.setDate(in5Days.getDate() + 5);
                    const in5DaysStr = in5Days.toISOString().split('T')[0];

                    db.get("SELECT COUNT(*) as count FROM membresias WHERE date(fecha_fin) >= date(?) AND date(fecha_fin) <= date(?) AND estado = 'activa'", [today, in5DaysStr], (err, row) => {
                        if (err) return reject(err);
                        stats.membresiasPorVencer = row.count;

                        // 5. Total del mes (from cuadre_mensual or sum of this month's vents + memberships)
                        const currentMonth = new Date().getMonth() + 1;
                        const currentYear = new Date().getFullYear();
                        
                        db.get("SELECT balance FROM cuadre_mensual WHERE mes = ? AND año = ?", [currentMonth, currentYear], (err, row) => {
                            if (err) return reject(err);
                            stats.totalMes = row ? row.balance : 0;
                            resolve(stats);
                        });
                    });
                });
            });
        });
    });
}

module.exports = {
    getDashboardStats
};
