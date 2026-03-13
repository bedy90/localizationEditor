<script setup lang="ts">
import { ref, computed } from 'vue';
import { useTranslationStore } from '../store/translationStore';
import { LanguageCode } from '../models/translation';

const translationStore = useTranslationStore();

// New language/module inputs
const newLanguageCode = ref('');
const newLanguageName = ref('');
const newLanguageFlag = ref('');
const newModuleName = ref('');
const showFlagPicker = ref(false);

const commonFlags = [
  '🇫🇷', '🇬🇧', '🇺🇸', '🇩🇪', '🇮🇹', '🇪🇸', '🇵🇹', '🇳🇱', '🇧🇪', '🇨🇭',
  '🇨🇦', '🇯🇵', '🇰🇷', '🇨🇳', '🇷🇺', '🇧🇷', '🇲🇽', '🇮🇳', '🇦🇺', '🇹🇷',
  '🇵🇱', '🇸🇪', '🇳🇴', '🇩🇰', '🇫🇮', '🇮🇪', '🇦🇹', '🇬🇷', '🇨🇿', '🇭🇺',
];

// Computed
const allModules = computed(() => {
  // Combine modules from existing translations with available modules
  const modules = new Set(translationStore.allModules);
  translationStore.availableModules.forEach(m => modules.add(m));
  return Array.from(modules).sort();
});

// Methods
function addLanguage() {
  if (!newLanguageCode.value.trim() || !newLanguageName.value.trim()) {
    window.api.dialog.error('Error', 'Language code and name are required');
    return;
  }

  if (translationStore.availableLanguages.some(lang => lang.code === newLanguageCode.value)) {
    window.api.dialog.error('Error', 'Language code already exists');
    return;
  }

  translationStore.addAvailableLanguage(
    newLanguageCode.value,
    newLanguageName.value,
    newLanguageFlag.value || undefined,
  );

  newLanguageCode.value = '';
  newLanguageName.value = '';
  newLanguageFlag.value = '';
}

function removeLanguage(code: string) {
  if (code === LanguageCode.FR || code === LanguageCode.EN) {
    window.api.dialog.error('Error', 'Cannot remove default languages (FR, EN)');
    return;
  }

  translationStore.removeAvailableLanguage(code);
}

function addModule() {
  if (!newModuleName.value.trim()) {
    window.api.dialog.error('Error', 'Module name is required');
    return;
  }

  if (translationStore.availableModules.includes(newModuleName.value)) {
    window.api.dialog.error('Error', 'Module already exists');
    return;
  }

  translationStore.addAvailableModule(newModuleName.value);
  newModuleName.value = '';
}

function removeModule(moduleName: string) {
  translationStore.removeAvailableModule(moduleName);
  // Also remove from existing translations
  translationStore.translations.forEach(translation => {
    translation.Modules = translation.Modules.filter(m => m !== moduleName);
  });
  translationStore.updateModules();
}

function goBack() {
  translationStore.closeSettings();
}
</script>

<template>
  <div class="settings-panel">
    <div class="settings-header">
      <button
        class="back-btn"
        @click="goBack"
      >
        ← Back to Translations
      </button>
      <h1>Settings</h1>
    </div>

    <div class="settings-content">
      <!-- Languages Section -->
      <section class="settings-section">
        <h2>Available Languages</h2>
        <p class="section-description">
          Manage the languages available for translations
        </p>

        <div class="language-list">
          <div
            v-for="lang in translationStore.availableLanguages"
            :key="lang.code"
            class="language-item"
          >
            <div class="language-info">
              <span
                v-if="lang.flag"
                class="flag"
              >{{ lang.flag }}</span>
              <span class="code">{{ lang.code }}</span>
              <span class="name">{{ lang.name }}</span>
            </div>
            <button
              :disabled="lang.code === 'fr' || lang.code === 'en'"
              class="remove-btn"
              @click="removeLanguage(lang.code)"
            >
              Remove
            </button>
          </div>
        </div>

        <div class="add-language">
          <h3>Add New Language</h3>
          <div class="add-form">
            <input
              v-model="newLanguageCode"
              type="text"
              placeholder="Language code (e.g., es)"
              maxlength="5"
            >
            <input
              v-model="newLanguageName"
              type="text"
              placeholder="Language name (e.g., Spanish)"
            >
            <div class="flag-input-container">
              <input
                v-model="newLanguageFlag"
                type="text"
                placeholder=""
                maxlength="2"
                class="flag-input"
                readonly
              >
              <button
                type="button"
                class="flag-picker-btn"
                title="Open flag picker"
                @click="showFlagPicker = !showFlagPicker"
              >
                🚩
              </button>
              <div
                v-if="showFlagPicker"
                    class="emoji-picker"
              >
                <div
                  v-for="flag in commonFlags"
                  :key="flag"
                  class="emoji-item"
                  @click="newLanguageFlag = flag; showFlagPicker = false"
                >
                  {{ flag }}
                </div>
              </div>
            </div>
            <button
              class="add-btn"
              @click="addLanguage"
            >
              Add Language
            </button>
          </div>
        </div>
      </section>

      <!-- Modules Section -->
      <section class="settings-section">
        <h2>Available Modules</h2>
        <p class="section-description">
          Manage the modules used in translations
        </p>

        <div class="module-list">
          <div
            v-for="module in allModules"
            :key="module"
            class="module-item"
          >
            <span class="module-name">{{ module }}</span>
            <button
              class="remove-btn"
              @click="removeModule(module)"
            >
              Remove
            </button>
          </div>
        </div>

        <div class="add-module">
          <h3>Add New Module</h3>
          <div class="add-form">
            <input
              v-model="newModuleName"
              type="text"
              placeholder="Module name (e.g., Admin)"
            >
            <button
              class="add-btn"
              @click="addModule"
            >
              Add Module
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.settings-panel {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--body-background-color);
}

.settings-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 2rem;
  background: var(--form-element-background-color);
  border-bottom: 1px solid var(--border-color);
}

.back-btn {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
  background: var(--button-background-color);
  color: var(--button-color);
  cursor: pointer;
  transition: background-color 0.2s;
}

.back-btn:hover {
  background: var(--button-hover-background-color);
}

.settings-header h1 {
  margin: 0;
  font-size: 1.5rem;
  color: var(--heading-color);
}

.settings-content {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}

.settings-section {
  margin-bottom: 3rem;
  padding: 1rem;
  background: var(--form-element-background-color);
  border-radius: 0.5rem;
  border: 1px solid var(--border-color);
}

.settings-section h2 {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  color: var(--heading-color);
}

.section-description {
  color: var(--muted-color);
  margin-bottom: 1.5rem;
}

.language-list, .module-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.language-item, .module-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: var(--body-background-color);
  border-radius: 0.25rem;
  border: 1px solid var(--table-border-color);
}

.language-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.flag {
  font-size: 1.2rem;
}

.code {
  font-weight: 600;
  min-width: 60px;
}

.name {
  color: var(--muted-color);
}

.module-name {
  font-weight: 500;
}

.remove-btn {
  padding: 0.25rem 0.75rem;
  border: 1px solid #dc3545;
  border-radius: 0.25rem;
  background: #dc3545;
  color: white;
  cursor: pointer;
  font-size: 0.85rem;
  transition: background-color 0.2s;
}

.remove-btn:hover:not(:disabled) {
  background: #c82333;
}

.remove-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.add-language, .add-module {
  border-top: 1px solid var(--border-color);
  padding-top: 1.5rem;
}

.add-language h3, .add-module h3 {
  margin: 0 0 1rem 0;
  font-size: 1rem;
  color: var(--heading-color);
}

.add-form {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.add-form input {
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
  background: var(--form-element-background-color);
  color: var(--form-element-color);
  flex: 1;
}

.flag-input-container {
  position: relative;
  display: flex;
  gap: 0.2rem;
  width: 100px;
}

.flag-input {
  width: 50px !important;
  text-align: center;
}

.flag-picker-btn {
  padding: 0 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
  background: var(--button-background-color);
  cursor: pointer;
}

.emoji-picker {
  position: absolute;
  bottom: 100%;
  left: 0;
  margin-bottom: 0.5rem;
  background: var(--primary-inverse, #ffffff);
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  padding: 0.5rem;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.3rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  width: max-content;
  min-width: 220px;
}

html[data-theme="dark"] .emoji-picker {
  background: #2a2a2a;
}

.emoji-item {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0.3rem;
  cursor: pointer;
  border-radius: 0.25rem;
  font-size: 1.2rem;
}

.emoji-item:hover {
  background: var(--button-hover-background-color);
}

.add-btn {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
  background: var(--link-color);
  color: white;
  cursor: pointer;
  transition: background-color 0.2s;
}

.add-btn:hover {
  background: var(--link-color);
  opacity: 0.8;
}

/* Responsive */
@media (max-width: 768px) {
  .settings-content {
    padding: 1rem;
  }

  .settings-section {
    padding: 1rem;
  }

  .add-form {
    flex-direction: column;
    align-items: stretch;
  }

  .language-item, .module-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .language-info {
    width: 100%;
  }
}
</style>
