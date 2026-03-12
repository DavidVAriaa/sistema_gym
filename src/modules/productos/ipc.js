const { ipcMain } = require('electron');
const prodController = require('./controller');

function setupProductosIPC() {
    ipcMain.handle('productos:create', async (event, data) => {
        return await prodController.createProducto(data);
    });

    ipcMain.handle('productos:getAll', async () => {
        return await prodController.getInventario();
    });

    ipcMain.handle('productos:update', async (event, {id, data}) => {
        return await prodController.updateProducto(id, data);
    });

    ipcMain.handle('productos:delete', async (event, id) => {
        return await prodController.deleteProducto(id);
    });
}

module.exports = {
    setupProductosIPC
};
