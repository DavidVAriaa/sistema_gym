const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld(
  'api', {
  // Basic app info
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),

  // We will organize IPC calls by module
  usuarios: {
    login: (username, password) => ipcRenderer.invoke('usuarios:login', { username, password })
  },
  clientes: {
    create: (data) => ipcRenderer.invoke('clientes:create', data),
    getAll: () => ipcRenderer.invoke('clientes:getAll'),
    getById: (id) => ipcRenderer.invoke('clientes:getById', id),
    update: (id, data) => ipcRenderer.invoke('clientes:update', { id, data }),
    delete: (id) => ipcRenderer.invoke('clientes:delete', id)
  },
  dashboard: {
    getStats: () => ipcRenderer.invoke('dashboard:getStats')
  },
  membresias: {
    getAll: (filtro) => ipcRenderer.invoke('membresias:getAll', filtro),
    getByCliente: (id) => ipcRenderer.invoke('membresias:getByCliente', id),
    create: (data) => ipcRenderer.invoke('membresias:create', data),
    checkStatus: () => ipcRenderer.invoke('membresias:checkStatus')
  },
  productos: {
    create: (data) => ipcRenderer.invoke('productos:create', data),
    getAll: () => ipcRenderer.invoke('productos:getAll'),
    update: (id, data) => ipcRenderer.invoke('productos:update', { id, data }),
    delete: (id) => ipcRenderer.invoke('productos:delete', id)
  },
  ventas: {
    create: (data) => ipcRenderer.invoke('ventas:create', data),
    getAll: () => ipcRenderer.invoke('ventas:getAll'),
    getDetails: (id) => ipcRenderer.invoke('ventas:getDetails', id)
  },
  entrenadores: {
    create: (data) => ipcRenderer.invoke('entrenadores:create', data),
    getAll: () => ipcRenderer.invoke('entrenadores:getAll'),
    update: (id, data) => ipcRenderer.invoke('entrenadores:update', { id, data }),
    delete: (id) => ipcRenderer.invoke('entrenadores:delete', id),
    registerPayment: (data) => ipcRenderer.invoke('entrenadores:registerPayment', data),
    getPayments: (id) => ipcRenderer.invoke('entrenadores:getPayments', id)
  },
  cuadres: {
    getDiario: (fecha) => ipcRenderer.invoke('cuadres:getDiario', fecha),
    getHistorialDiario: () => ipcRenderer.invoke('cuadres:getHistorialDiario'),
    getMensual: ({mes, anio}) => ipcRenderer.invoke('cuadres:getMensual', {mes, anio}),
    getHistorialMensual: () => ipcRenderer.invoke('cuadres:getHistorialMensual')
  }
  // More modules will be added here
}
);
