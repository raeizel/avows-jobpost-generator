const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  // data: ArrayBuffer / Uint8Array
  saveFile: (filename, data) => ipcRenderer.invoke('save-file', { filename, data }),
  // files: [{ name, data }]
  saveFiles: (folderName, files) => ipcRenderer.invoke('save-files', { folderName, files }),
  getVersion: () => ipcRenderer.invoke('app-version'),
  // LinkedIn (token & kunci tetap di main process; halaman hanya menerima nama & hasil)
  linkedin: {
    status: () => ipcRenderer.invoke('li-status'),
    login: () => ipcRenderer.invoke('li-login'),
    logout: () => ipcRenderer.invoke('li-logout'),
    post: (payload) => ipcRenderer.invoke('li-post', payload),
    onProgress: (fn) => { const h = (e, m) => fn(m); ipcRenderer.on('li-progress', h); return () => ipcRenderer.removeListener('li-progress', h); },
  },
});
