// / <reference types="vite-plugin-electron/electron-env" />

declare namespace NodeJS {
  interface ProcessEnv {
    /**
     * The built directory structure
     *
     * ```tree
     * ├─┬─┬ dist
     * │ │ └── index.html
     * │ │
     * │ ├─┬ dist-electron
     * │ │ ├── main.js
     * │ │ └── preload.js
     * │
     * ```
     */
    APP_ROOT: string
    /** /dist/ or /public/ */
    VITE_PUBLIC: string
  }
}

// Used in Renderer process, expose in `preload.ts`
interface Window {
  ipcRenderer: import('electron').IpcRenderer
  api: {
    dialog: {
      openFile: () => Promise<string | null>
      saveFile: (filePath?: string) => Promise<string | null>
      confirm: (message: string, detail?: string) => Promise<boolean>
      alert: (message: string, detail?: string) => Promise<void>
      error: (message: string, detail?: string) => Promise<void>
    }
    file: {
      read: (path: string) => Promise<
        | { success: true; content: string; fileName: string }
        | { success: false; error: string; message: string }
      >
      write: (path: string, content: string) => Promise<{ success: boolean }>
    }
    app: {
      quit: () => Promise<void>
    }
  }
}
