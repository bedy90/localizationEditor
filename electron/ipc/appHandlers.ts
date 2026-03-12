import { ipcMain, app } from 'electron';

export function registerAppHandlers() {
  ipcMain.handle('app:quit', async () => {
    app.quit();
  });
}