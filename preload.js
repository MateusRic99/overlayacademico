const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Data persistence
  loadData: () => ipcRenderer.invoke('load-data'),
  saveData: (data) => ipcRenderer.invoke('save-data', data),

  // Window control
  toggleExpand: (expand) => ipcRenderer.invoke('toggle-expand', expand),
  setOpacity: (opacity) => ipcRenderer.invoke('set-opacity', opacity),
  setAlwaysOnTop: (flag) => ipcRenderer.invoke('set-always-on-top', flag),
  closeApp: () => ipcRenderer.invoke('close-app'),
  minimizeApp: () => ipcRenderer.invoke('minimize-app'),
  moveWindowBy: (dx, dy) => ipcRenderer.invoke('move-window-by', { dx, dy }),

  // Export
  exportPdf: (htmlContent, title) => ipcRenderer.invoke('export-pdf', { htmlContent, title }),
  exportDocx: (data) => ipcRenderer.invoke('export-docx', data),

  // Events from main
  onToggleWindow: (callback) => {
    ipcRenderer.on('on-toggle-window', (_event, value) => callback(value));
  }
});

