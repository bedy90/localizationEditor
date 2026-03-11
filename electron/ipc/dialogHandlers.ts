import { ipcMain, dialog } from "electron";

export function registerDialogHandlers() {
  ipcMain.handle("dialog:openFile", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openFile"],
      filters: [{ name: "JSON Files", extensions: ["json"] }],
    });

    if (result.canceled) return null;

    return result.filePaths[0];
  });

  ipcMain.handle("dialog:saveFile", async (_, filePath?: string) => {
    const result = await dialog.showSaveDialog({
      defaultPath: filePath,
      filters: [{ name: "JSON Files", extensions: ["json"] }],
    });

    if (result.canceled) return null;

    return result.filePath;
  });

  ipcMain.handle("dialog:confirm", async (_, message: string, detail?: string) => {
    const result = await dialog.showMessageBox({
      type: "question",
      buttons: ["Yes", "No"],
      defaultId: 0,
      title: "Confirm",
      message: message,
      detail: detail,
    });

    return result.response === 0;
  });

  ipcMain.handle("dialog:alert", async (_, message: string, detail?: string) => {
    await dialog.showMessageBox({
      type: "info",
      buttons: ["OK"],
      message: message,
      detail: detail,
    });
  });

  ipcMain.handle("dialog:error", async (_, message: string, detail?: string) => {
    await dialog.showMessageBox({
      type: "error",
      buttons: ["OK"],
      message: message,
      detail: detail,
    });
  });
}