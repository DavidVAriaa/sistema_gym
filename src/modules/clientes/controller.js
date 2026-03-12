const clienteModel = require('./model');

async function createCliente(data) {
    try {
        if(!data.nombre || !data.cedula) {
            return { success: false, message: 'Nombre y Cédula son obligatorios' };
        }
        const id = await clienteModel.createCliente(data);
        return { success: true, message: 'Cliente creado exitosamente', id };
    } catch (error) {
        console.error('Error creating cliente:', error);
        if (error.code === 'SQLITE_CONSTRAINT') {
            return { success: false, message: 'La cédula ya está registrada' };
        }
        return { success: false, message: 'Error interno del servidor' };
    }
}

async function getAllClientes() {
    try {
        const clientes = await clienteModel.getAllClientes();
        return { success: true, data: clientes };
    } catch (error) {
        console.error('Error getting clientes:', error);
        return { success: false, message: 'Error al obtener clientes' };
    }
}

async function getCliente(id) {
    try {
        const cliente = await clienteModel.getClienteById(id);
        if (!cliente) return { success: false, message: 'Cliente no encontrado' };
        return { success: true, data: cliente };
    } catch (error) {
        console.error('Error getting cliente:', error);
        return { success: false, message: 'Error al obtener cliente' };
    }
}

async function updateCliente(id, data) {
    try {
        await clienteModel.updateCliente(id, data);
        return { success: true, message: 'Cliente actualizado exitosamente' };
    } catch (error) {
        console.error('Error updating cliente:', error);
        return { success: false, message: 'Error al actualizar cliente' };
    }
}

async function deleteCliente(id) {
    try {
        await clienteModel.softDeleteCliente(id);
        return { success: true, message: 'Cliente eliminado exitosamente' };
    } catch (error) {
        console.error('Error deleting cliente:', error);
        return { success: false, message: 'Error al eliminar cliente' };
    }
}

const extrasModel = require('./model_extras');

async function saveExtras(id_cliente, data) {
    try {
        if(data.contacto) await extrasModel.saveContactoEmergencia(id_cliente, data.contacto);
        if(data.medica) await extrasModel.saveInfoMedica(id_cliente, data.medica);
        return { success: true, message: 'Información extra guardada exitosamente' };
    } catch (error) {
        console.error('Error saving extras:', error);
        return { success: false, message: 'Error al guardar información extra' };
    }
}

async function getExtras(id_cliente) {
    try {
        const contacto = await extrasModel.getContactoEmergencia(id_cliente);
        const medica = await extrasModel.getInfoMedica(id_cliente);
        return { success: true, data: { contacto, medica } };
    } catch (error) {
        console.error('Error getting extras:', error);
        return { success: false, message: 'Error al obtener información extra' };
    }
}

module.exports = {
    createCliente,
    getAllClientes,
    getCliente,
    updateCliente,
    deleteCliente,
    saveExtras,
    getExtras
};
