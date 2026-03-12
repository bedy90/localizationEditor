import { ipcMain } from 'electron';
import fs from 'fs';
import path from 'path';

export function registerFileHandlers() {
  ipcMain.handle('file:read', async (_, filePath: string) => {
    try {
      const data = fs.readFileSync(filePath, 'utf-8');
      return {
        success: true,
        content: data,
        fileName: path.basename(filePath),
      };
    } catch (error) {
      console.error('Error reading file:', error);
      throw error;
    }
  });

  ipcMain.handle('file:write', async (_, filePath: string, content: string) => {
    try {
      fs.writeFileSync(filePath, content, 'utf-8');
      return { success: true };
    } catch (error) {
      console.error('Error writing file:', error);
      throw error;
    }
  });

  ipcMain.handle('file:new', async () => {
    return { success: true };
  });
}