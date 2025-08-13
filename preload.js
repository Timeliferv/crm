const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  restartApp: () => ipcRenderer.send('restart-app'),
  onUpdateAvailable: (callback) => ipcRenderer.on('update-available', callback),
  onUpdateDownloaded: (callback) => ipcRenderer.on('update-downloaded', callback),
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  
  listBackups: () => ipcRenderer.invoke('backups:list'),
  restoreBackup: (fileName) => ipcRenderer.invoke('backups:restore', fileName),

  // ОНОВЛЕНО: Методи для керування вікном
  minimizeWindow: () => ipcRenderer.send('window-control', 'minimize'),
  maximizeWindow: () => ipcRenderer.send('window-control', 'maximize'),
  closeWindow: () => ipcRenderer.send('window-control', 'close'),
});

console.log('Preload script loaded.');
