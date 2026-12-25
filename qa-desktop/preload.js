const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('qaApi', {
  getFilePath: (file) => webUtils.getPathForFile(file),
  runQa: (payload) => ipcRenderer.invoke('run-qa', payload),
  openPath: (targetPath) => ipcRenderer.invoke('open-path', targetPath),
  onLog: (cb) => ipcRenderer.on('qa-log', (_event, text) => cb(text)),
});
