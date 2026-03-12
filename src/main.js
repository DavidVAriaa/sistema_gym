const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const dbConnection = require('./database/connection');
const dbSchema = require('./database/schema');
const { setupUsuariosIPC } = require('./modules/usuarios/ipc');
const { setupDashboardIPC } = require('./modules/dashboard/ipc');
const { setupClientesIPC } = require('./modules/clientes/ipc');
const { setupMembresiasIPC } = require('./modules/membresias/ipc');
const { setupProductosIPC } = require('./modules/productos/ipc');
const { setupVentasIPC } = require('./modules/ventas/ipc');
const { setupEntrenadoresIPC } = require('./modules/entrenadores/ipc');
const { setupCuadresIPC } = require('./modules/cuadres/ipc');

// Keep a global reference of the window object, if you don't, the window will
// be closed automatically when the JavaScript object is garbage collected.
let mainWindow;

function createWindow() {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    frame: true, // we use the default frame for now, can be customized later
    webPreferences: {
      nodeIntegration: false, // Security best practice
      contextIsolation: true, // Security best practice
      preload: path.join(__dirname, 'preload.js')
    },
    show: false, // Don't show until ready-to-show event to prevent flickering
  });

  // Remove menu bar for a cleaner, web-app like look
  mainWindow.setMenuBarVisibility(false);

  // Load the login file by default
  mainWindow.loadFile(path.join(__dirname, 'login.html'));

  // Pipe renderer console logs to the main process terminal
  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
      console.log(`[RENDERER] ${message}`);
  });

  // Open the DevTools.
  // mainWindow.webContents.openDevTools();

  mainWindow.once('ready-to-show', () => {
    mainWindow.maximize(); // Maximize for full ERP feel
    mainWindow.show();
  });

  // Emitted when the window is closed.
  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
  // Initialize Database
  dbConnection.connect();
  dbSchema.initSchema();

  createWindow();

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', function () {
  dbConnection.close();
  if (process.platform !== 'darwin') app.quit();
});


// -- IPC Handlers Base Setup --
// These will be delegated to the different modules later
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

// Setup Module IPCs
setupUsuariosIPC();
setupDashboardIPC();
setupClientesIPC();
setupMembresiasIPC();
setupProductosIPC();
setupVentasIPC();
setupEntrenadoresIPC();
setupCuadresIPC();




