<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useTranslationStore } from '../store/translationStore'
import { LanguageCode, TranslationValue } from '../models/translation'

const translationStore = useTranslationStore()

const name = ref('')
const selectedModules = ref<string[]>([])
const selectedModule = ref('')
const newModuleName = ref('')
const values = ref<TranslationValue[]>([
  { LangCode: LanguageCode.FR, Value: '' },
  { LangCode: LanguageCode.EN, Value: '' },
])

const availableModules = computed(() => {
  const all = new Set(translationStore.allModules)
  selectedModules.value.forEach(m => all.add(m))
  return Array.from(all).sort()
})

watch(
  () => translationStore.showEditor,
  (show) => {
    if (show && translationStore.editingIndex >= 0) {
      // Load existing translation
      const translation = translationStore.translations[translationStore.editingIndex]
      name.value = translation.Name
      selectedModules.value = [...translation.Modules]
      values.value = translation.Values.map(v => ({ ...v }))
    } else if (show) {
      // Reset for new translation
      name.value = ''
      selectedModules.value = []
      values.value = [
        { LangCode: LanguageCode.FR, Value: '' },
        { LangCode: LanguageCode.EN, Value: '' },
      ]
      selectedModule.value = ''
      newModuleName.value = ''
    }
  }
)

function addModule() {
  if (selectedModule.value && !selectedModules.value.includes(selectedModule.value)) {
    selectedModules.value.push(selectedModule.value)
    selectedModule.value = ''
  }
}

function addNewModule() {
  if (newModuleName.value && !selectedModules.value.includes(newModuleName.value)) {
    selectedModules.value.push(newModuleName.value)
    newModuleName.value = ''
  }
}

function removeModule(index: number) {
  selectedModules.value.splice(index, 1)
}

function addLanguage() {
  values.value.push({ LangCode: '', Value: '' })
}

function removeLanguage(index: number) {
  if (values.value.length > 1) {
    values.value.splice(index, 1)
  }
}

function save() {
  if (!name.value.trim()) {
    window.api.dialog.error('Error', 'Translation name is required')
    return
  }

  if (selectedModules.value.length === 0) {
    window.api.dialog.error('Error', 'At least one module must be selected')
    return
  }

  if (values.value.some(v => !v.LangCode || !v.Value)) {
    window.api.dialog.error('Error', 'All language codes and values must be filled')
    return
  }

  if (translationStore.isNewTranslation) {
    translationStore.addTranslation(name.value, selectedModules.value, values.value)
  } else {
    translationStore.updateTranslation(name.value, selectedModules.value, values.value)
  }

  translationStore.closeEditor()
}

function getNormalizedLangCode(value: TranslationValue): string {
  return value.LangCode ? value.LangCode.toUpperCase() : ''
}

function setNormalizedLangCode(value: TranslationValue, code: string) {
  value.LangCode = code ? code.toUpperCase() : ''
}

function cancel() {
  translationStore.closeEditor()
}
</script>

<template>
  <dialog v-if="translationStore.showEditor" open class="editor-modal">
    <article>
      <header>
        <h2>{{ translationStore.isNewTranslation ? 'New Translation' : 'Edit Translation' }}</h2>
        <button @click="cancel" class="close-btn">&times;</button>
      </header>

      <div class="form-group">
        <label for="trans-name">Translation Name</label>
        <input
          id="trans-name"
          v-model="name"
          type="text"
          placeholder="e.g., HELLO_WORLD"
          required
        />
      </div>

      <div class="form-group">
        <label>Modules</label>
        <div class="modules-section">
          <div class="add-module-section">
            <select v-model="selectedModule" class="module-select">
              <option value="">Select a module...</option>
              <option
                v-for="module in availableModules"
                :key="module"
                :value="module"
              >
                {{ module }}
              </option>
            </select>
            <button @click="addModule" type="button" :disabled="!selectedModule">Add</button>
          </div>

          <div class="add-new-module">
            <input
              v-model="newModuleName"
              type="text"
              placeholder="Or create new module..."
            />
            <button @click="addNewModule" type="button" :disabled="!newModuleName">Create</button>
          </div>

          <div class="selected-modules">
            <h4>Selected Modules:</h4>
            <div v-if="selectedModules.length === 0" class="no-modules">
              No modules selected
            </div>
            <div v-else class="module-tags">
              <span
                v-for="(module, index) in selectedModules"
                :key="module"
                class="module-tag"
              >
                {{ module }}
                <button @click="removeModule(index)" class="remove-tag">&times;</button>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="form-group">
        <label>Values</label>
        <div class="values-list">
          <div v-for="(value, index) in values" :key="index" class="value-row">
            <select :value="getNormalizedLangCode(value)" @input="(event) => setNormalizedLangCode(value, (event.target as HTMLSelectElement).value)" class="lang-select">
              <option value="">Select language...</option>
              <option
                v-for="lang in translationStore.availableLanguages"
                :key="lang.code"
                :value="lang.code.toUpperCase()"
              >
                {{ lang.flag }} {{ lang.name }} ({{ lang.code }})
              </option>
            </select>
            <input
              v-model="value.Value"
              type="text"
              placeholder="Translation value"
              class="value-input"
            />
            <button
              @click="removeLanguage(index)"
              type="button"
              :disabled="values.length === 1"
              class="remove-btn"
            >
              Remove
            </button>
          </div>
          <button @click="addLanguage" type="button" class="add-btn">Add Language</button>
        </div>
      </div>

      <footer>
        <button @click="save" type="button" class="primary">Save</button>
        <button @click="cancel" type="button">Cancel</button>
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
  padding: 1.5rem;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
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
  margin-bottom: 1rem;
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
  padding: 0.4rem;
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
  background: var(--form-element-background-color);
  color: var(--form-element-color);
  flex: 1;
  font-size: 0.9rem;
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
  gap: 0.75rem;
}

.value-row {
  display: flex;
  gap: 0.4rem;
  align-items: center;
}

.lang-select {
  width: 180px;
}

.value-input {
  flex: 1;
}

.remove-btn {
  white-space: nowrap;
  padding: 0.4rem 0.6rem;
  font-size: 0.9rem;
}

.add-btn {
  width: 100%;
  margin-top: 0.4rem;
  padding: 0.6rem;
  font-size: 0.9rem;
}

footer {
  display: flex;
  gap: 0.8rem;
  margin-top: 1.5rem;
  padding-top: 0.8rem;
  border-top: 1px solid var(--border-color);
  justify-content: flex-end;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button {
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
  background: var(--button-background-color);
  color: var(--button-color);
  cursor: pointer;
  transition: background-color 0.2s;
  font-size: 0.9rem;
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

