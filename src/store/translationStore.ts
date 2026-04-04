import { defineStore } from 'pinia';
import { Translation, TranslationValue } from '../models/translation';
import { FileService } from '../services/fileService';

export const useTranslationStore = defineStore('translation', {
  state: () => ({
    translations: [] as Translation[],
    filePath: '',
    previousFilePath: '', // To restore file state when returning from settings
    isNewFile: false, // Track if this is a brand new file (not yet saved)
    isDirty: false,
    selectedTranslationIndex: -1,
    filters: {
      name: '',
      module: '',
      value: '',
    },
    allModules: [] as string[],
    availableLanguages: [] as { code: string; name: string }[],
    availableModules: [] as string[],
    showEditor: false,
    editingIndex: -1, // -1 for new translation
  }),

  getters: {
    filteredTranslations: (state) => {
      return FileService.filterTranslations(state.translations, state.filters);
    },

    hasUnsavedChanges: (state) => state.isDirty,

    selectedTranslation: (state) => {
      if (state.selectedTranslationIndex >= 0) {
        return state.translations[state.selectedTranslationIndex];
      }
      return null;
    },

    isNewTranslation: (state) => state.editingIndex === -1,
  },

  actions: {
    loadTranslations(content: string, filePath: string) {
      try {
        const result = FileService.parseTranslationFile(content);
        this.translations = result.translations.sort((a, b) => a.Name.localeCompare(b.Name));
        this.filePath = filePath;
        this.isNewFile = false; // This is an existing file
        this.isDirty = false;
        this.selectedTranslationIndex = -1;

        // Load metadata if available, otherwise initialize defaults
        if (result.metadata) {
          // Clean metadata: Remove any existing 'flag' properties
          this.availableLanguages = result.metadata.supportedLanguages.map(lang => ({
            code: lang.code,
            name: lang.name,
          }));
          this.availableModules = result.metadata.availableModules;
        } else {
          this.initializeProjectSettings();
        }

        this.updateModules();

        // Auto-fill availableModules from translations if empty
        if (this.availableModules.length === 0 && this.allModules.length > 0) {
          this.availableModules = [...this.allModules];
        }
      } catch (error) {
        console.error('Error loading translations:', error);
        throw error;
      }
    },

    updateModules() {
      this.allModules = FileService.getAllModules(this.translations);
    },

    setFilters(name: string, module: string, value: string) {
      this.filters = { name, module, value };
    },

    addTranslation(name: string, modules: string[], values: TranslationValue[]) {
      this.translations = FileService.addTranslation(
        this.translations,
        name,
        modules,
        values,
      );
      this.isDirty = true;
      this.updateModules();
    },

    updateTranslation(name: string, modules: string[], values: TranslationValue[]) {
      if (this.editingIndex >= 0) {
        this.translations = FileService.updateTranslation(
          this.translations,
          this.editingIndex,
          name,
          modules,
          values,
        );
        this.isDirty = true;
        this.updateModules();
      }
    },

    deleteTranslation(index: number) {
      this.translations = FileService.deleteTranslation(this.translations, index);
      this.isDirty = true;
      this.updateModules();
      if (this.selectedTranslationIndex === index) {
        this.selectedTranslationIndex = -1;
      }
    },

    selectTranslation(index: number) {
      this.selectedTranslationIndex = index;
    },

    startEditingTranslation(index: number) {
      this.editingIndex = index;
      this.showEditor = true;
    },

    startNewTranslation() {
      this.editingIndex = -1;
      this.showEditor = true;
    },

    closeEditor() {
      this.showEditor = false;
      this.editingIndex = -1;
    },

    exportToJson(): string {
      const metadata = {
        supportedLanguages: this.availableLanguages,
        availableModules: this.availableModules,
      };
      return FileService.stringifyTranslations(this.translations, metadata);
    },

    initializeProjectSettings() {
      // When loading a file without metadata, default to fr-CA + en-US
      if (this.availableLanguages.length === 0) {
        this.availableLanguages = [
          { code: 'fr-CA', name: 'Français (Canada)' },
          { code: 'en-US', name: 'Anglais (États-Unis)' },
        ];
      }
      // Do NOT initialize modules - leave empty for user to add as needed
    },

    reset() {
      this.translations = [];
      this.filePath = '';
      this.previousFilePath = '';
      this.isNewFile = false;
      this.isDirty = false;
      this.selectedTranslationIndex = -1;
      this.filters = { name: '', module: '', value: '' };
      this.allModules = [];
      this.availableLanguages = [];
      this.availableModules = [];
      this.showEditor = false;
      this.editingIndex = -1;
    },

    markClean() {
      this.isDirty = false;
    },

    // Project settings management
    addAvailableLanguage(code: string, name: string, sourceLangCode?: string) {
      if (!this.availableLanguages.some(lang => lang.code === code)) {
        this.availableLanguages.push({ code, name });

        // Clone values if requested
        if (sourceLangCode) {
          this.translations.forEach(translation => {
            // First, ensure we don't have this code already in Values for some reason
            translation.Values = translation.Values.filter(v => v.LangCode !== code);

            const sourceVal = translation.Values.find(v => v.LangCode === sourceLangCode);
            if (sourceVal) {
              translation.Values.push({
                LangCode: code,
                Value: sourceVal.Value,
              });
            } else {
              // Ensure entry is present even if source was missing
              translation.Values.push({
                LangCode: code,
                Value: '',
              });
            }
          });
        }

        this.isDirty = true;
      }
    },

    removeAvailableLanguage(code: string) {
      if (this.availableLanguages.length <= 1) {
        return; // Safety check - handled by UI as well
      }

      this.availableLanguages = this.availableLanguages.filter(lang => lang.code !== code);

      // Cascade: remove all values associated with this language
      this.translations = FileService.removeLanguage(this.translations, code);

      this.isDirty = true;
    },

    addAvailableModule(module: string) {
      if (!this.availableModules.includes(module)) {
        this.availableModules.push(module);
        this.isDirty = true;
      }
    },

    removeAvailableModule(module: string) {
      this.availableModules = this.availableModules.filter(m => m !== module);
      this.isDirty = true;
    },

    renameModule(oldName: string, newName: string) {
      // Update in availableModules
      const idx = this.availableModules.indexOf(oldName);
      if (idx >= 0) {
        this.availableModules[idx] = newName;
      }
      // Cascade to all translations
      this.translations.forEach(translation => {
        const mIdx = translation.Modules.indexOf(oldName);
        if (mIdx >= 0) {
          translation.Modules[mIdx] = newName;
        }
      });
      this.updateModules();
      this.isDirty = true;
    },

    renameLanguage(oldCode: string, newCode: string) {
      // Update in availableLanguages
      const lang = this.availableLanguages.find(l => l.code === oldCode);
      if (lang) {
        lang.code = newCode;
      }
      // Cascade to all translations values
      this.translations.forEach(translation => {
        const val = translation.Values.find(v => v.LangCode === oldCode);
        if (val) {
          val.LangCode = newCode;
        }
      });
      this.isDirty = true;
    },

    updateLanguageMetadata(code: string, newName: string) {
      const lang = this.availableLanguages.find(l => l.code === code);
      if (lang) {
        lang.name = newName;
        this.isDirty = true;
      }
    },

    openSettings() {
      // Save current file path before going to settings
      this.previousFilePath = this.filePath;
      this.filePath = 'settings';
    },

    closeSettings() {
      // Restore file path when returning from settings
      this.filePath = this.previousFilePath || '';
    },
  },
});
