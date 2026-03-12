/* eslint-disable @typescript-eslint/no-shadow */

import { ipcRenderer, contextBridge } from 'electron';

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args;
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args));
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args;
    return ipcRenderer.off(channel, ...omit);
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args;
    return ipcRenderer.send(channel, ...omit);
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args;
    return ipcRenderer.invoke(channel, ...omit);
  },
});

// API applicative propre
contextBridge.exposeInMainWorld('api', {

  dialog: {
    openFile: () => ipcRenderer.invoke('dialog:openFile'),
    saveFile: (filePath?: string) => ipcRenderer.invoke('dialog:saveFile', filePath),
    confirm: (message: string, detail?: string) => ipcRenderer.invoke('dialog:confirm', message, detail),
    alert: (message: string, detail?: string) => ipcRenderer.invoke('dialog:alert', message, detail),
    error: (message: string, detail?: string) => ipcRenderer.invoke('dialog:error', message, detail),
  },

  file: {
    read: (path: string) => ipcRenderer.invoke('file:read', path),
    write: (path: string, content: string) => ipcRenderer.invoke('file:write', path, content),
  },

  app: {
    quit: () => ipcRenderer.invoke('app:quit'),
  },

});