<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTranslationStore } from '../store/translationStore';
import { TranslationValue } from '../models/translation';

const { t } = useI18n();
const translationStore = useTranslationStore();

const name = ref('');
const selectedModules = ref<string[]>([]);
const selectedModule = ref('');
const newModuleName = ref('');
const values = ref<TranslationValue[]>([
  { LangCode: 'fr-CA', Value: '' },
  { LangCode: 'en-US', Value: '' },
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

      // Ensure we have all current available languages, even if the translation didn't have them
      values.value = translationStore.availableLanguages.map(lang => {
        const existingValue = translation.Values.find(v => v.LangCode === lang.code);
        return {
          LangCode: lang.code,
          Value: existingValue ? existingValue.Value : '',
        };
      });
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
    window.api.dialog.error(t('titleError'), t('errTranslationNameRequired'));
    return;
  }

  if (selectedModules.value.length === 0) {
    window.api.dialog.error(t('titleError'), t('errModuleSelectionRequired'));
    return;
  }

  if (values.value.some(v => !v.LangCode || !v.Value)) {
    window.api.dialog.error(t('titleError'), t('errFillAllLanguages'));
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
        <h2>{{ translationStore.isNewTranslation ? t('titleNewTranslation') : t('titleEditTranslation') }}</h2>
        <button
          class="close-btn"
          @click="cancel"
        >
          &times;
        </button>
      </header>

      <div class="form-group">
        <label for="trans-name">{{ t('lblTranslationName') }}</label>
        <input
          id="trans-name"
          v-model="name"
          type="text"
          :placeholder="t('phTranslationNameExample')"
          required
        >
      </div>

      <div class="form-group">
        <label>{{ t('lblModules') }}</label>
        <div class="modules-section">
          <div class="add-module-section">
            <select
              v-model="selectedModule"
              class="module-select"
            >
              <option value="">
                {{ t('phSelectModule') }}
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
              {{ t('btnAdd') }}
            </button>
          </div>

          <div class="add-new-module">
            <input
              v-model="newModuleName"
              type="text"
              :placeholder="t('phCreateNewModule')"
            >
            <button
              type="button"
              :disabled="!newModuleName"
              @click="addNewModule"
            >
              {{ t('btnCreate') }}
            </button>
          </div>

          <div class="selected-modules">
            <h4>{{ t('lblSelectedModules') }}</h4>
            <div
              v-if="selectedModules.length === 0"
              class="no-modules"
            >
              {{ t('lblNoModulesSelected') }}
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
        <label>{{ t('lblValues') }}</label>
        <div class="values-list">
          <div
            v-for="(value, index) in values"
            :key="index"
            class="value-row"
          >
            <div class="lang-label">
              <span v-if="value.LangCode">{{ value.LangCode }}</span>
            </div>
            <input
              v-model="value.Value"
              type="text"
              :placeholder="t('phTranslationValue')"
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
          {{ t('btnSave') }}
        </button>
        <button
          type="button"
          @click="cancel"
        >
          {{ t('btnCancel') }}
        </button>
      </footer>
    </article>
  </dialog>
</template>

<style scoped src="../assets/styles/translation-editor.css"></style>