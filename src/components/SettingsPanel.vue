<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTranslationStore } from '../store/translationStore';

const { t } = useI18n();
const translationStore = useTranslationStore();

// New language/module inputs
const newLanguageCode = ref('');
const newLanguageName = ref('');
const newModuleName = ref('');
const renamingModule = ref('');
const renameValue = ref('');

const showCloneModal = ref(false);
const cloneSourceCode = ref('');
const pendingLanguage = ref<{ code: string, name: string } | null>(null);

const renamingLanguage = ref('');
const renameLangName = ref('');

const RFC_5646_LANGUAGES = [
  { code: 'fr-CA', name: 'Français (Canada)' },
  { code: 'fr-FR', name: 'Français (France)' },
  { code: 'en-US', name: 'English (US)' },
  { code: 'en-CA', name: 'English (Canada)' },
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'es-ES', name: 'Español (España)' },
  { code: 'es-MX', name: 'Español (México)' },
  { code: 'de-DE', name: 'Deutsch (Deutschland)' },
  { code: 'it-IT', name: 'Italiano (Italia)' },
  { code: 'pt-BR', name: 'Português (Brasil)' },
  { code: 'pt-PT', name: 'Português (Portugal)' },
  { code: 'ja-JP', name: '日本語 (日本)' },
  { code: 'ko-KR', name: '한국어 (대한민국)' },
  { code: 'zh-CN', name: '中文 (中国)' },
  { code: 'nl-NL', name: 'Nederlands (Nederland)' },
  { code: 'pl-PL', name: 'Polski (Polska)' },
  { code: 'ru-RU', name: 'Русский (Россия)' },
];

// Computed
const allModules = computed(() => {
  // Combine modules from existing translations with available modules
  const modules = new Set(translationStore.allModules);
  translationStore.availableModules.forEach(m => modules.add(m));
  return Array.from(modules).sort();
});

function onLanguageSelect() {
  const standard = RFC_5646_LANGUAGES.find(l => l.code === newLanguageCode.value);
  if (standard) {
    newLanguageName.value = standard.name;
  }
}

async function addLanguage() {
  if (!newLanguageCode.value.trim() || !newLanguageName.value.trim()) {
    window.api.dialog.error(t('titleError'), t('errLangRequired'));
    return;
  }

  if (translationStore.availableLanguages.some(lang => lang.code.toLowerCase() === newLanguageCode.value.toLowerCase())) {
    window.api.dialog.error(t('titleError'), t('errLangExists'));
    return;
  }

  // If there are existing languages, ask to clone
  if (translationStore.availableLanguages.length > 0) {
    const wantToClone = await window.api.dialog.confirm(
      t('titleConfirmClone'),
      t('lblConfirmCloneDesc'),
    );

    if (wantToClone) {
      pendingLanguage.value = {
        code: newLanguageCode.value,
        name: newLanguageName.value,
      };
      showCloneModal.value = true;
      cloneSourceCode.value = translationStore.availableLanguages[0].code;
      return;
    }
  }

  // Otherwise or if no, just add empty
  translationStore.addAvailableLanguage(
    newLanguageCode.value,
    newLanguageName.value,
  );

  resetAddLanguageForm();
}

function resetAddLanguageForm() {
  newLanguageCode.value = '';
  newLanguageName.value = '';
  showCloneModal.value = false;
  pendingLanguage.value = null;
}

function confirmClone() {
  if (!pendingLanguage.value) return;

  translationStore.addAvailableLanguage(
    pendingLanguage.value.code,
    pendingLanguage.value.name,
    cloneSourceCode.value,
  );

  resetAddLanguageForm();
}

function cancelClone() {
  if (!pendingLanguage.value) return;

  // Just add empty if they cancelled the selection but initially said yes to cloning
  translationStore.addAvailableLanguage(
    pendingLanguage.value.code,
    pendingLanguage.value.name,
  );

  window.api.dialog.alert(
    t('titleConfirmClone'),
    t('msgLangAddedWithoutClone'),
  );

  resetAddLanguageForm();
}

async function removeLanguage(code: string) {
  const c = code.toLowerCase();

  // Rule: Cannot remove default-required languages (this is a legacy logic, keeping it for now)
  if (c === 'fr-ca' || c === 'en-us') {
    window.api.dialog.error(t('titleError'), t('errCannotRemoveDefaultLang'));
    return;
  }

  // Rule: Cannot remove the last language
  if (translationStore.availableLanguages.length <= 1) {
    window.api.dialog.error(t('titleError'), t('errCannotRemoveLastLang'));
    return;
  }

  // Safety confirmation for cascading delete
  const confirmed = await window.api.dialog.confirm(
    t('titleConfirmDelete'),
    t('lblDeleteLangConfirm'),
  );

  if (confirmed) {
    translationStore.removeAvailableLanguage(code);
  }
}

function startRenameLanguage(lang: { code: string, name: string }) {
  renamingLanguage.value = lang.code;
  renameLangName.value = lang.name;
}

function confirmRenameLanguage(code: string) {
  const newName = renameLangName.value.trim();
  if (!newName) {
    window.api.dialog.error(t('titleError'), t('errLangRequired'));
    return;
  }

  translationStore.updateLanguageMetadata(code, newName);

  renamingLanguage.value = '';
  renameLangName.value = '';
}

function cancelRenameLang() {
  renamingLanguage.value = '';
  renameLangName.value = '';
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
            <template v-if="renamingLanguage === lang.code">
              <div class="rename-form">
                <span class="code-readonly">{{ lang.code }}</span>
                <input
                  v-model="renameLangName"
                  type="text"
                  :placeholder="t('phLangName')"
                  @keyup.enter="confirmRenameLanguage(lang.code)"
                  @keyup.esc="cancelRenameLang"
                >
                <button
                  class="confirm-btn"
                  @click="confirmRenameLanguage(lang.code)"
                >
                  ✓
                </button>
                <button
                  class="cancel-btn"
                  @click="cancelRenameLang"
                >
                  ✕
                </button>
              </div>
            </template>
            <template v-else>
              <div class="language-info">
                <span class="code">{{ lang.code }}</span>
                <span class="name">{{ lang.name }}</span>
              </div>
              <div class="module-actions">
                <button
                  class="rename-btn"
                  @click="startRenameLanguage(lang)"
                >
                  {{ t('btnRename') }}
                </button>
                <button
                  :disabled="lang.code.toLowerCase() === 'fr-ca' || lang.code.toLowerCase() === 'en-us'"
                  class="remove-btn"
                  @click="removeLanguage(lang.code)"
                >
                  {{ t('btnRemove') }}
                </button>
              </div>
            </template>
          </div>
        </div>

        <div class="add-new-form">
          <h4>{{ t('titleAddNewLanguage') }}</h4>
          <div class="form-row">
            <select
              v-model="newLanguageCode"
              class="lang-select"
              @change="onLanguageSelect"
            >
              <option
                value=""
                disabled
              >
                Code...
              </option>
              <option
                v-for="l in RFC_5646_LANGUAGES"
                :key="l.code"
                :value="l.code"
              >
                {{ l.code }} ({{ l.name }})
              </option>
            </select>
            <input
              v-model="newLanguageName"
              type="text"
              :placeholder="t('phLangName')"
            >
            <button
              class="primary"
              @click="addLanguage"
            >
              {{ t('btnAddLanguage') }}
            </button>
          </div>

          <!-- Clone Selection Modal -->
          <div
            v-if="showCloneModal"
            class="clone-overlay"
          >
            <div class="clone-modal">
              <h4>{{ t('titleSelectSourceLanguage') }}</h4>
              <p>{{ t('lblSelectSourceLanguageDesc') }}</p>
              <select v-model="cloneSourceCode">
                <option
                  v-for="lang in translationStore.availableLanguages"
                  :key="lang.code"
                  :value="lang.code"
                >
                  {{ lang.name }} ({{ lang.code }})
                </option>
              </select>
              <div class="modal-actions">
                <button
                  class="primary"
                  @click="confirmClone"
                >
                  {{ t('btnValidate') }}
                </button>
                <button
                  class="secondary"
                  @click="cancelClone"
                >
                  {{ t('btnCancel') }}
                </button>
              </div>
            </div>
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