const { ipcMain } = require('electron');
const control = require('./controller');

function setupEntrenadoresIPC() {
    ipcMain.handle('entrenadores:create', async (event, data) => {
        return await control.createEntrenador(data);
    });

    ipcMain.handle('entrenadores:getAll', async () => {
        return await control.getAllEntrenadores();
    });

    ipcMain.handle('entrenadores:update', async (event, {id, data}) => {
        return await control.updateEntrenador(id, data);
    });

    ipcMain.handle('entrenadores:delete', async (event, id) => {
        return await control.deleteEntrenador(id);
    });

    ipcMain.handle('entrenadores:registerPayment', async (event, data) => {
        return await control.registerPayment(data);
    });

    ipcMain.handle('entrenadores:getPayments', async (event, id) => {
        return await control.getPayments(id);
    });
}

module.exports = {
    setupEntrenadoresIPC
};
