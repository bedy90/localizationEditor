import { BrowserWindow } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VITE_DEV_SERVER_URL, RENDERER_DIST } from './main';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createWindow() {

  const win = new BrowserWindow({
    width: 1000,
    height: 750,
    minWidth: 985,
    minHeight: 700,
    autoHideMenuBar: true,
    icon: path.join(process.env.VITE_PUBLIC!, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  });

  win.webContents.on('did-finish-load', () => {
    win.webContents.send(
      'main-process-message',
      new Date().toLocaleString(),
    );
  });

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'));
  }

  return win;
}