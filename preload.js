const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  config: {
    get: () => ipcRenderer.invoke('config:get'),
    set: (data) => ipcRenderer.invoke('config:set', data),
  },
  sessions: {
    load: () => ipcRenderer.invoke('sessions:load'),
    save: (sessions) => ipcRenderer.invoke('sessions:save', sessions),
  },
  image: {
    pick: () => ipcRenderer.invoke('image:pick'),
    read: (localPath) => ipcRenderer.invoke('image:read', localPath),
  },
})
