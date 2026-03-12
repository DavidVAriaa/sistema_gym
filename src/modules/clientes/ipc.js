const { ipcMain } = require('electron');
const clienteController = require('./controller');

function setupClientesIPC() {
    ipcMain.handle('clientes:create', async (event, data) => {
        return await clienteController.createCliente(data);
    });

    ipcMain.handle('clientes:getAll', async () => {
        return await clienteController.getAllClientes();
    });

    ipcMain.handle('clientes:getById', async (event, id) => {
        return await clienteController.getCliente(id);
    });

    ipcMain.handle('clientes:update', async (event, { id, data }) => {
        return await clienteController.updateCliente(id, data);
    });

    ipcMain.handle('clientes:delete', async (event, id) => {
        return await clienteController.deleteCliente(id);
    });
}

module.exports = {
    setupClientesIPC
};
