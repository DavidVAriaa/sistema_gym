const { ipcMain } = require('electron');
const membresiasController = require('./controller');

function setupMembresiasIPC() {
    ipcMain.handle('membresias:getAll', async (event, filtro) => {
        return await membresiasController.getMembresias(filtro);
    });

    ipcMain.handle('membresias:getByCliente', async (event, id_cliente) => {
        return await membresiasController.getMembresiasByCliente(id_cliente);
    });

    ipcMain.handle('membresias:create', async (event, data) => {
        return await membresiasController.createMembresia(data);
    });

    ipcMain.handle('membresias:checkStatus', async () => {
        return await membresiasController.checkAndUpdateStatus();
    });
}

module.exports = {
    setupMembresiasIPC
};
