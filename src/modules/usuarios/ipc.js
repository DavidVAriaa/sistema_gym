const { ipcMain } = require('electron');
const authController = require('./controller');

function setupUsuariosIPC() {
  ipcMain.handle('usuarios:login', async (event, { username, password }) => {
    return await authController.loginUser(username, password);
  });
}

module.exports = {
  setupUsuariosIPC
};
