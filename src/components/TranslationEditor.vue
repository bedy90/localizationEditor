<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useTranslationStore } from '../store/translationStore';
import { LanguageCode, TranslationValue } from '../models/translation';

const translationStore = useTranslationStore();

const name = ref('');
const selectedModules = ref<string[]>([]);
const selectedModule = ref('');
const newModuleName = ref('');
const values = ref<TranslationValue[]>([
  { LangCode: LanguageCode.FR, Value: '' },
  { LangCode: LanguageCode.EN, Value: '' },
]);

const availableModules = computed(() => {
  const all = new Set(translationStore.allModules);
  // Also include available modules from project settings
  translationStore.availableModules.forEach(m => all.add(m));
  selectedModules.value.forEach(m => all.add(m));
  return Array.from(all).sort();
});

watch(
  () => translationStore.showEditor,
  (show) => {
    if (show && translationStore.editingIndex >= 0) {
      // Load existing translation
      const translation = translationStore.translations[translationStore.editingIndex];
      name.value = translation.Name;
      selectedModules.value = [...translation.Modules];
      values.value = translation.Values.map(v => ({ ...v }));
    } else if (show) {
      // Reset for new translation - initialize with all available project languages
      name.value = '';
      selectedModules.value = [];
      values.value = translationStore.availableLanguages.map(lang => ({
        LangCode: lang.code,
        Value: '',
      }));
      selectedModule.value = '';
      newModuleName.value = '';
    }
  },
);

function addModule() {
  if (selectedModule.value && !selectedModules.value.includes(selectedModule.value)) {
    selectedModules.value.push(selectedModule.value);
    selectedModule.value = '';
  }
}

function addNewModule() {
  if (newModuleName.value && !selectedModules.value.includes(newModuleName.value)) {
    selectedModules.value.push(newModuleName.value);
    newModuleName.value = '';
  }
}

function removeModule(index: number) {
  selectedModules.value.splice(index, 1);
}

function save() {
  if (!name.value.trim()) {
    window.api.dialog.error('Error', 'Translation name is required');
    return;
  }

  if (selectedModules.value.length === 0) {
    window.api.dialog.error('Error', 'At least one module must be selected');
    return;
  }

  if (values.value.some(v => !v.LangCode || !v.Value)) {
    window.api.dialog.error('Error', 'All language codes and values must be filled');
    return;
  }

  if (translationStore.isNewTranslation) {
    translationStore.addTranslation(name.value, selectedModules.value, values.value);
  } else {
    translationStore.updateTranslation(name.value, selectedModules.value, values.value);
  }

  translationStore.closeEditor();
}

function cancel() {
  translationStore.closeEditor();
}
</script>

<template>
  <dialog
    v-if="translationStore.showEditor"
    open
    class="editor-modal"
  >
    <article>
      <header>
        <h2>{{ translationStore.isNewTranslation ? 'New Translation' : 'Edit Translation' }}</h2>
        <button
          class="close-btn"
          @click="cancel"
        >
          &times;
        </button>
      </header>

      <div class="form-group">
        <label for="trans-name">Translation Name</label>
        <input
          id="trans-name"
          v-model="name"
          type="text"
          placeholder="e.g., HELLO_WORLD"
          required
        >
      </div>

      <div class="form-group">
        <label>Modules</label>
        <div class="modules-section">
          <div class="add-module-section">
            <select
              v-model="selectedModule"
              class="module-select"
            >
              <option value="">
                Select a module...
              </option>
              <option
                v-for="module in availableModules"
                :key="module"
                :value="module"
              >
                {{ module }}
              </option>
            </select>
            <button
              type="button"
              :disabled="!selectedModule"
              @click="addModule"
            >
              Add
            </button>
          </div>

          <div class="add-new-module">
            <input
              v-model="newModuleName"
              type="text"
              placeholder="Or create new module..."
            >
            <button
              type="button"
              :disabled="!newModuleName"
              @click="addNewModule"
            >
              Create
            </button>
          </div>

          <div class="selected-modules">
            <h4>Selected Modules:</h4>
            <div
              v-if="selectedModules.length === 0"
              class="no-modules"
            >
              No modules selected
            </div>
            <div
              v-else
              class="module-tags"
            >
              <span
                v-for="(module, index) in selectedModules"
                :key="module"
                class="module-tag"
              >
                {{ module }}
                <button
                  class="remove-tag"
                  @click="removeModule(index)"
                >&times;</button>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="form-group">
        <label>Values</label>
        <div class="values-list">
          <div
            v-for="(value, index) in values"
            :key="index"
            class="value-row"
          >
            <div class="lang-label">
              <span v-if="value.LangCode">{{
                translationStore.availableLanguages.find(l => l.code === value.LangCode)?.flag
              }} {{
                translationStore.availableLanguages.find(l => l.code === value.LangCode)?.name
              }} ({{ value.LangCode }})</span>
            </div>
            <input
              v-model="value.Value"
              type="text"
              placeholder="Translation value"
              class="value-input"
            >
          </div>
        </div>
      </div>

      <footer>
        <button
          type="button"
          class="primary"
          @click="save"
        >
          Save
        </button>
        <button
          type="button"
          @click="cancel"
        >
          Cancel
        </button>
      </footer>
    </article>
  </dialog>
</template>

<style scoped>
dialog {
  border: none;
  border-radius: 0.5rem;
  padding: 0;
  max-width: 700px;
  width: 95vw;
  max-height: 90vh;
  overflow-y: auto;
  z-index: 2000;
}

dialog::backdrop {
  z-index: 1999;
}

article {
  margin: 0;
  padding: 1rem;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  padding-bottom: 0.4rem;
  border-bottom: 1px solid var(--border-color);
}

header h2 {
  margin: 0;
  font-size: 1.1rem;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: var(--muted-color);
  padding: 0.2rem;
  border-radius: 0.2rem;
}

.close-btn:hover {
  background: var(--button-background-color);
  color: var(--button-color);
}

.form-group {
  margin-bottom: 0.75rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.3rem;
  font-weight: 600;
  font-size: 0.9rem;
}

.modules-section {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.add-module-section, .add-new-module {
  display: flex;
  gap: 0.4rem;
  align-items: center;
}

.module-select, .lang-select {
  padding: 0.3rem 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
  background: var(--form-element-background-color);
  color: var(--form-element-color);
  flex: 1;
  font-size: 0.85rem;
}

.selected-modules {
  margin-top: 0.5rem;
}

.selected-modules h4 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--heading-color);
}

.no-modules {
  color: var(--muted-color);
  font-style: italic;
  padding: 0.5rem;
}

.module-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.module-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.5rem;
  background: var(--link-color);
  color: white;
  border-radius: 0.25rem;
  font-size: 0.85rem;
}

.remove-tag {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0;
  font-size: 1rem;
  line-height: 1;
}

.remove-tag:hover {
  opacity: 0.8;
}

.values-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.value-row {
  display: flex;
  gap: 0.4rem;
  align-items: center;
}

.lang-label {
  width: 160px;
  padding: 0.25rem 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 0.25rem;
  border: 1px solid var(--border-color);
  font-size: 0.85rem;
  color: var(--muted-color);
  white-space: nowrap;
  display: flex;
  align-items: center;
  min-height: 28px;
}

.lang-label span {
  display: block;
}

.value-input {
  flex: 1;
}

footer {
  display: flex;
  gap: 0.8rem;
  margin-top: 0.75rem;
  padding-top: 0.6rem;
  border-top: 1px solid var(--border-color);
  justify-content: flex-end;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button {
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
  background: var(--button-background-color);
  color: var(--button-color);
  cursor: pointer;
  transition: background-color 0.2s;
  font-size: 0.85rem;
  font-weight: 500;
}

button:hover:not(:disabled) {
  background: var(--button-hover-background-color);
}

.primary {
  background: var(--link-color);
  color: white;
}

.primary:hover:not(:disabled) {
  background: var(--link-color);
  opacity: 0.9;
}

/* Responsive */
@media (max-width: 768px) {
  article {
    padding: 1rem;
  }

  .value-row {
    flex-direction: column;
    align-items: stretch;
  }

  .lang-select {
    width: 100%;
  }

  .add-module-section, .add-new-module {
    flex-direction: column;
  }

  .module-select {
    width: 100%;
  }
}
</style>

