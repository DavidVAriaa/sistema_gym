const model = require('./model');

async function getDiario(fecha) {
    try {
        const dateStr = fecha || new Date().toISOString().split('T')[0];
        const data = await model.getCuadreDiario(dateStr);
        return { success: true, data };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error al obtener cuadre diario' };
    }
}

async function getHistorialDiario() {
    try {
        const data = await model.getHistorialDiario();
        return { success: true, data };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error cargando historial de cuadres diarios' };
    }
}

async function getMensual(mes, anio) {
    try {
        const d = new Date();
        const m = mes || (d.getMonth() + 1);
        const y = anio || d.getFullYear();
        
        // This generates/updates it dynamically on request
        const data = await model.generateCuadreMensual(m, y);
        return { success: true, data };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error calculando cuadre mensual' };
    }
}

async function getHistorialMensual() {
    try {
        const data = await model.getHistorialMensual();
        return { success: true, data };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error cargando historial mensual' };
    }
}

module.exports = {
    getDiario,
    getHistorialDiario,
    getMensual,
    getHistorialMensual
};
