<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTranslationStore } from '../store/translationStore';
import { LanguageCode } from '../models/translation';

const { t } = useI18n();
const translationStore = useTranslationStore();

// New language/module inputs
const newLanguageCode = ref('');
const newLanguageName = ref('');
const newLanguageFlag = ref('');
const newModuleName = ref('');
const showFlagPicker = ref(false);
const renamingModule = ref('');
const renameValue = ref('');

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
    window.api.dialog.error(t('titleError'), t('errLangRequired'));
    return;
  }

  if (translationStore.availableLanguages.some(lang => lang.code.toUpperCase() === newLanguageCode.value.toUpperCase())) {
    window.api.dialog.error(t('titleError'), t('errLangExists'));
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
    window.api.dialog.error(t('titleError'), t('errCannotRemoveDefaultLang'));
    return;
  }

  translationStore.removeAvailableLanguage(code);
}

function addModule() {
  if (!newModuleName.value.trim()) {
    window.api.dialog.error(t('titleError'), t('errModuleRequired'));
    return;
  }

  if (translationStore.availableModules.includes(newModuleName.value)) {
    window.api.dialog.error(t('titleError'), t('errModuleExists'));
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

function startRenameModule(moduleName: string) {
  renamingModule.value = moduleName;
  renameValue.value = moduleName;
}

function confirmRenameModule(oldName: string) {
  const newName = renameValue.value.trim();
  if (!newName) {
    window.api.dialog.error(t('titleError'), t('errModuleRequired'));
    return;
  }
  if (newName !== oldName && translationStore.availableModules.includes(newName)) {
    window.api.dialog.error(t('titleError'), t('errModuleExists'));
    return;
  }
  if (newName !== oldName) {
    translationStore.renameModule(oldName, newName);
  }
  renamingModule.value = '';
  renameValue.value = '';
}

function cancelRename() {
  renamingModule.value = '';
  renameValue.value = '';
}

</script>

<template>
  <div class="settings-panel">
    <header class="panel-header">
      <div class="title-section">
        <button
          class="back-btn"
          @click="translationStore.closeSettings()"
        >
          {{ t('btnBackToTranslations') }}
        </button>
        <h2>{{ t('titleSettings') }}</h2>
      </div>
    </header>

    <div class="settings-content">
      <!-- Languages Section -->
      <section class="settings-section">
        <h3>{{ t('titleAvailableLanguages') }}</h3>
        <p class="section-desc">
          {{ t('lblManageLanguagesDesc') }}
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
              {{ t('btnRemove') }}
            </button>
          </div>
        </div>

        <div class="add-new-form">
          <h4>{{ t('titleAddNewLanguage') }}</h4>
          <div class="form-row">
            <input
              v-model="newLanguageCode"
              type="text"
              :placeholder="t('phLangCode')"
              maxlength="5"
            >
            <input
              v-model="newLanguageName"
              type="text"
              :placeholder="t('phLangName')"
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
              class="primary"
              @click="addLanguage"
            >
              {{ t('btnAddLanguage') }}
            </button>
          </div>
        </div>
      </section>

      <!-- Modules Section -->
      <section class="settings-section">
        <h3>{{ t('titleAvailableModules') }}</h3>
        <p class="section-desc">
          {{ t('lblManageModulesDesc') }}
        </p>

        <div class="module-list">
          <div
            v-for="module in allModules"
            :key="module"
            class="module-item"
          >
            <template v-if="renamingModule === module">
              <div class="rename-form">
                <input
                  v-model="renameValue"
                  type="text"
                  @keyup.enter="confirmRenameModule(module)"
                  @keyup.esc="cancelRename"
                >
                <button
                  class="confirm-btn"
                  @click="confirmRenameModule(module)"
                >
                  ✓
                </button>
                <button
                  class="cancel-btn"
                  @click="cancelRename"
                >
                  ✕
                </button>
              </div>
            </template>
            <template v-else>
              <span class="module-name">{{ module }}</span>
              <div class="module-actions">
                <button
                  class="rename-btn"
                  @click="startRenameModule(module)"
                >
                  {{ t('btnRename') }}
                </button>
                <button
                  class="remove-btn"
                  @click="removeModule(module)"
                >
                  {{ t('btnRemove') }}
                </button>
              </div>
            </template>
          </div>
        </div>

        <div class="add-new-form">
          <h4>{{ t('titleAddNewModule') }}</h4>
          <div class="form-row">
            <input
              v-model="newModuleName"
              type="text"
              :placeholder="t('phModuleName')"
            >
            <button
              class="primary"
              @click="addModule"
            >
              {{ t('btnAddModule') }}
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped src="../assets/styles/settings-panel.css"></style>