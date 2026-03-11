import { defineStore } from "pinia";
import { AppPreferences, FileHistoryEntry } from "../models/translation";

const STORAGE_KEY = "app-preferences";
const MAX_HISTORY = 10;

export const useAppStore = defineStore("app", {
  state: () => ({
    prefs: loadPreferences(),
    showQuitConfirm: false,
    pendingQuitWithoutSave: false,
  }),

  getters: {
    fileHistory: (state) => state.prefs.fileHistory,
    lastOpenedFile: (state) => state.prefs.lastOpenedFile,
    darkMode: (state) => state.prefs.darkMode,
  },

  actions: {
    addToHistory(path: string, name: string) {
      // Remove if already exists
      this.prefs.fileHistory = this.prefs.fileHistory.filter(f => f.path !== path);
      
      // Add to beginning
      const entry: FileHistoryEntry = {
        path,
        name,
        lastOpened: new Date(),
      };
      
      this.prefs.fileHistory.unshift(entry);
      
      // Keep only last 10
      if (this.prefs.fileHistory.length > MAX_HISTORY) {
        this.prefs.fileHistory.pop();
      }
      
      this.prefs.lastOpenedFile = path;
      this.savePreferences();
    },

    removeFromHistory(path: string) {
      this.prefs.fileHistory = this.prefs.fileHistory.filter(f => f.path !== path);
      this.savePreferences();
    },

    setFilterState(filters: { name: string; module: string; value: string }) {
      this.prefs.filterState = filters;
      this.savePreferences();
    },

    toggleDarkMode() {
      this.prefs.darkMode = !this.prefs.darkMode;
      applyDarkMode(this.prefs.darkMode);
      this.savePreferences();
    },

    savePreferences() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.prefs));
    },

    confirmQuit(withoutSave: boolean) {
      this.pendingQuitWithoutSave = withoutSave;
      this.showQuitConfirm = false;
      window.api.app.quit();
    },

    cancelQuit() {
      this.showQuitConfirm = false;
      this.pendingQuitWithoutSave = false;
    },
  },
});

function loadPreferences(): AppPreferences {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const prefs = JSON.parse(stored);
      // Convert date strings back to Date objects
      prefs.fileHistory = prefs.fileHistory.map((entry: any) => ({
        ...entry,
        lastOpened: new Date(entry.lastOpened),
      }));
      // Apply dark mode preference
      applyDarkMode(prefs.darkMode);
      return prefs;
    } catch (e) {
      console.error("Error loading preferences:", e);
    }
  }

  const defaultPrefs: AppPreferences = {
    fileHistory: [],
    darkMode: false,
    filterState: { name: "", module: "", value: "" },
  };
  
  return defaultPrefs;
}

function applyDarkMode(enabled: boolean) {
  if (enabled) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
}



