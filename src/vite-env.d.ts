// / <reference types="vite/client" />

interface Window {
  api: {
    dialog: {
      openFile: () => Promise<string | null>;
      saveFile: (filePath?: string) => Promise<string | null>;
      confirm: (message: string, detail?: string) => Promise<boolean>;
      alert: (message: string, detail?: string) => Promise<void>;
      error: (message: string, detail?: string) => Promise<void>;
    };
    file: {
      read: (path: string) => Promise<{ success: boolean; content: string; fileName: string }>;
      write: (path: string, content: string) => Promise<{ success: boolean }>;
    };
    app: {
      quit: () => Promise<void>;
    };
  };
}
