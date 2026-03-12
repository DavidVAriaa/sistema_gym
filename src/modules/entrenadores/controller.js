const model = require('./model');

async function createEntrenador(data) {
    try {
        if (!data.nombre || !data.cedula) {
            return { success: false, message: 'Nombre y cédula son requeridos' };
        }
        const id = await model.createEntrenador(data);
        return { success: true, message: 'Entrenador creado', id };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error interno al crear entrenador' };
    }
}

async function getAllEntrenadores() {
    try {
        const data = await model.getAllEntrenadores();
        return { success: true, data };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error cargando entrenadores' };
    }
}

async function updateEntrenador(id, data) {
    try {
        const changes = await model.updateEntrenador(id, data);
        if (changes === 0) return { success: false, message: 'Entrenador no encontrado' };
        return { success: true, message: 'Entrenador actualizado' };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error actualizando entrenador' };
    }
}

async function deleteEntrenador(id) {
    try {
        await model.deleteEntrenador(id);
        return { success: true, message: 'Entrenador inhabilitado' };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error inhabilitando entrenador' };
    }
}

async function registerPayment(data) {
    try {
        if (!data.id_entrenador || !data.monto) {
            return { success: false, message: 'Entrenador y monto son requeridos' };
        }
        const payload = {
            id_entrenador: data.id_entrenador,
            monto: data.monto,
            fecha: new Date().toISOString().split('T')[0], // YYYY-MM-DD
            descripcion: data.descripcion || 'Pago de porcentaje'
        };
        const id = await model.registerPayment(payload);
        return { success: true, message: 'Pago registrado y descontado del cuadre diario', id };
    } catch (err) {
        console.error(err);
        return { success: false, message: 'Error registrando el pago' };
    }
}

async function getPayments(id_entrenador) {
    try {
        const data = await model.getPaymentsByEntrenador(id_entrenador);
        return { success: true, data };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error cargando pagos' };
    }
}

module.exports = {
    createEntrenador,
    getAllEntrenadores,
    updateEntrenador,
    deleteEntrenador,
    registerPayment,
    getPayments
};
