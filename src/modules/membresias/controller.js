const membresiaModel = require('./model');

async function getMembresias(filtro) {
    try {
        const data = await membresiaModel.getMembresias(filtro);
        return { success: true, data };
    } catch (error) {
        console.error("Error getting membresias:", error);
        return { success: false, message: 'Error al obtener membresías' };
    }
}

async function getMembresiasByCliente(id_cliente) {
    try {
        const data = await membresiaModel.getMembresiasByCliente(id_cliente);
        return { success: true, data };
    } catch (error) {
        console.error("Error getting membresias por cliente:", error);
        return { success: false, message: 'Error al obtener historial de membresías' };
    }
}

async function checkAndUpdateStatus() {
    try {
        const today = new Date().toISOString().split('T')[0];
        const changes = await membresiaModel.updateMembresiasStatus(today);
        console.log(`Updated ${changes} memberships to vencida status.`);
        return { success: true, changes };
    } catch (error) {
        console.error("Error updating membresias status:", error);
        return { success: false, message: 'Error actualizando estados' };
    }
}

async function createMembresia(data) {
    try {
        // Validate
        if (!data.id_cliente || !data.tipo || !data.precio) {
            return { success: false, message: 'Faltan datos requeridos (Cliente, Tipo, Precio)' };
        }

        // Calculate Dates
        const today = new Date();
        const startDate = new Date(today);
        let endDate = new Date(today);

        // Calculate duration based on type
        // The prompt rules specifically ask: "La mensual dura 30 días"
        // And "Si paga antes de vencer, la nueva fecha empieza desde la fecha de vencimiento."
        
        // Let's check if the user has an active membership first to apply the rule "paga antes de vencer"
        const existing = await membresiaModel.getMembresiasByCliente(data.id_cliente);
        const active = existing.find(m => m.estado === 'activa');
        
        if (active) {
            // New start date is the active membership end date
            const activeEnd = new Date(active.fecha_fin);
            if (activeEnd > startDate) {
                startDate.setTime(activeEnd.getTime());
                endDate.setTime(activeEnd.getTime());
            } else {
                // Should be already managed by Cron/Check, but just in case
                await checkAndUpdateStatus();
            }
        }

        switch (data.tipo.toLowerCase()) {
            case 'diaria':
                endDate.setDate(startDate.getDate() + 1);
                break;
            case 'semanal':
                endDate.setDate(startDate.getDate() + 7);
                break;
            case 'quincenal':
                endDate.setDate(startDate.getDate() + 15);
                break;
            case 'mensual':
                endDate.setDate(startDate.getDate() + 30);
                break;
            default:
                return { success: false, message: 'Tipo de membresía no válido' };
        }

        const payload = {
            id_cliente: data.id_cliente,
            tipo: data.tipo,
            precio: data.precio,
            fecha_inicio: startDate.toISOString().split('T')[0],
            fecha_fin: endDate.toISOString().split('T')[0]
        };

        const id = await membresiaModel.createMembresia(payload);
        
        // Sum to daily balance
        const todayStr = new Date().toISOString().split('T')[0];
        await membresiaModel.sumToCuadreDiario(todayStr, data.precio);

        return { success: true, message: 'Membresía registrada exitosamente', id };
    } catch (error) {
        console.error("Error creating membresia:", error);
        return { success: false, message: 'Error interno registranto la membresía' };
    }
}

module.exports = {
    getMembresias,
    getMembresiasByCliente,
    createMembresia,
    checkAndUpdateStatus
};
