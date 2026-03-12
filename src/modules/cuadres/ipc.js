const { ipcMain } = require('electron');
const control = require('./controller');

function setupCuadresIPC() {
    ipcMain.handle('cuadres:getDiario', async (event, fecha) => {
        return await control.getDiario(fecha);
    });

    ipcMain.handle('cuadres:getHistorialDiario', async () => {
        return await control.getHistorialDiario();
    });

    ipcMain.handle('cuadres:getMensual', async (event, {mes, anio}) => {
        return await control.getMensual(mes, anio);
    });

    ipcMain.handle('cuadres:getHistorialMensual', async () => {
        return await control.getHistorialMensual();
    });
}

module.exports = {
    setupCuadresIPC
};
