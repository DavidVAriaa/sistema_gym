const prodModel = require('./model');

async function createProducto(data) {
    try {
        if (!data.nombre || data.precio === undefined) {
            return { success: false, message: 'Nombre y precio son requeridos' };
        }
        const id = await prodModel.createProducto(data);
        return { success: true, message: 'Producto creado', id };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error al crear producto' };
    }
}

async function getInventario() {
    try {
        const data = await prodModel.getProductosInventario();
        return { success: true, data };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error al cargar productos' };
    }
}

async function updateProducto(id, data) {
    try {
        const changes = await prodModel.updateProducto(id, data);
        if (changes === 0) return { success: false, message: 'Producto no encontrado' };
        return { success: true, message: 'Producto actualizado' };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error al actualizar producto' };
    }
}

async function deleteProducto(id) {
    try {
        await prodModel.deleteProducto(id);
        return { success: true, message: 'Producto eliminado' };
    } catch(err) {
        console.error(err);
        return { success: false, message: 'Error al eliminar producto' };
    }
}

module.exports = {
    createProducto,
    getInventario,
    updateProducto,
    deleteProducto
};
