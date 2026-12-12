const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nova', {
  getKey: () => ipcRenderer.invoke('key:get'),
  saveKey: key => ipcRenderer.invoke('key:save', key),
  chat: payload => ipcRenderer.invoke('ai:chat', payload),
  opacity: value => ipcRenderer.invoke('window:opacity', value),
  alwaysOnTop: value => ipcRenderer.invoke('window:top', value),
  hide: () => ipcRenderer.invoke('window:hide'),
  minimize: () => ipcRenderer.invoke('window:minimize'),
  close: () => ipcRenderer.invoke('window:close')
});