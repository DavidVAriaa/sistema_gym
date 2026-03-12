const { ipcMain } = require('electron');
const dashController = require('./controller');

function setupDashboardIPC() {
    ipcMain.handle('dashboard:getStats', async () => {
        return await dashController.loadDashboard();
    });
}

module.exports = {
    setupDashboardIPC
};
