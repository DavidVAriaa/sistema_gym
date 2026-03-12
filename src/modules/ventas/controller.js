const ventasModel = require('./model');

async function createVenta(data) {
    try {
        if (!data.detalles || data.detalles.length === 0) {
            return { success: false, message: 'La venta debe tener al menos un producto' };
        }
        
        // Calculate items and total safely
        let total = 0;
        let total_items = 0;
        for (const item of data.detalles) {
            total += item.subtotal;
            total_items += item.cantidad;
        }

        const payload = {
            id_cliente: data.id_cliente || null, // null for generic customer
            fecha: new Date().toISOString().split('T')[0], // YYYY-MM-DD
            total: total,
            total_items: total_items,
            detalles: data.detalles
        };

        const id = await ventasModel.createVenta(payload);
        return { success: true, message: 'Venta registrada con éxito', id };
        
    } catch(err) {
        console.error("Venta error:", err);
        return { success: false, message: 'Error interno al registrar venta' };
    }
}

async function getAllVentas() {
    try {
        const data = await ventasModel.getAllVentas();
        return { success: true, data };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error cargando historial de ventas' };
    }
}

async function getVentaDetails(id_venta) {
    try {
        const data = await ventasModel.getVentaDetails(id_venta);
        return { success: true, data };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error cargando detalles de la venta' };
    }
}

module.exports = {
    createVenta,
    getAllVentas,
    getVentaDetails
};
