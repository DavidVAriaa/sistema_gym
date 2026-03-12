const { ipcMain } = require('electron');
const ventasController = require('./controller');

function setupVentasIPC() {
    ipcMain.handle('ventas:create', async (event, data) => {
        return await ventasController.createVenta(data);
    });

    ipcMain.handle('ventas:getAll', async () => {
        return await ventasController.getAllVentas();
    });

    ipcMain.handle('ventas:getDetails', async (event, id_venta) => {
        return await ventasController.getVentaDetails(id_venta);
    });
}

module.exports = {
    setupVentasIPC
};
