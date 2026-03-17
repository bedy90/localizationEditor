<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useAppStore } from '../store/appStore';
import { useTranslationStore } from '../store/translationStore';

const { t, locale } = useI18n();
const appStore = useAppStore();
const translationStore = useTranslationStore();

async function saveFile() {
  let filePathToUse = translationStore.filePath;
  let isNew = false;

  // If we're in settings, use the previous file path to save
  if (translationStore.filePath === 'settings') {
    filePathToUse = translationStore.previousFilePath;
  }

  // For new files, always open Save As dialog
  if (translationStore.isNewFile) {
    const path = await window.api.dialog.saveFile();
    if (!path) return;
    filePathToUse = path;
    translationStore.isNewFile = false;
    translationStore.filePath = path;
    translationStore.previousFilePath = path;
    isNew = true;
  }

  try {
    const content = translationStore.exportToJson();
    const result = await window.api.file.write(filePathToUse, content);
    if (result.success) {
      translationStore.markClean();

      if (isNew) {
        const fileName = filePathToUse.split(/[/\\]/).pop() || filePathToUse;
        appStore.addToHistory(filePathToUse, fileName);
      }

      await window.api.dialog.alert(t('titleSuccess'), t('titleSuccess')); // Success is both title and message here, maybe add a message?
    }
  } catch (error) {
    console.error('Error saving file:', error);
    await window.api.dialog.error(t('titleError'), t('errFailedToSaveFile'));
  }
}

function goHome() {
  // keep behaviour for Home button
  if (translationStore.isDirty) {
    window.api.dialog.confirm(
      t('titleUnsavedChanges'),
      t('lblUnsavedChangesDesc'),
    ).then(confirmed => {
      if (confirmed) {
        translationStore.reset();
      }
    });
  } else {
    translationStore.reset();
  }
}

async function closeFile() {
  // close current file but keep app open; confirm on unsaved changes
  if (translationStore.isDirty) {
    const confirmed = await window.api.dialog.confirm(
      t('titleUnsavedChanges'),
      t('lblCloseFileDesc'),
    );
    if (!confirmed) return;
  }
  translationStore.reset();
}

function openSettings() {
  translationStore.openSettings();
}

async function quitApp() {
  // always ask before quitting
  let confirmed;
  if (translationStore.isDirty) {
    confirmed = await window.api.dialog.confirm(
      t('titleUnsavedChanges'),
      t('lblQuitSaveDesc'),
    );
    if (confirmed) {
      await saveFile();
    }
  } else {
    confirmed = await window.api.dialog.confirm(
      t('titleUnsavedChanges'), // Using unsaved changes title or app title? Let's use app title or generic confirm
      t('lblQuitConfirmDesc'),
    );
  }
  if (confirmed) {
    appStore.confirmQuit(false);
  }
}

</script>

<template>
  <!-- toolbar is only shown when a file is open (or we're editing settings) -->
  <div
    v-if="translationStore.filePath && translationStore.filePath !== ''"
    class="toolbar"
  >
    <div class="left-section">
      <h1>📋 {{ t('appTitle') }}</h1>
      <div class="nav-buttons">
        <button
          class="nav-btn"
          @click="goHome"
        >
          {{ t('btnHome') }}
        </button>
        <button
          v-if="translationStore.filePath && translationStore.filePath !== 'settings'"
          class="nav-btn"
          @click="openSettings"
        >
          {{ t('btnSettings') }}
        </button>
      </div>
    </div>

    <div class="actions">
      <!-- when a file is open the useful actions appear -->
      <button
        :disabled="!translationStore.isDirty"
        class="btn-action"
        @click="saveFile"
      >
        {{ t('btnSave') }}
      </button>
      <button
        class="btn-action"
        @click="closeFile"
      >
        {{ t('btnClose') }}
      </button>
      <button
        class="btn-action btn-quit"
        @click="quitApp"
      >
        {{ t('btnQuit') }}
      </button>

      <div class="lang-selector">
        <label for="lang">🌐</label>
        <select
          id="lang"
          v-model="locale"
        >
          <option value="fr">
            FR
          </option>
          <option value="en">
            EN
          </option>
        </select>
      </div>
      <span
        v-if="translationStore.isDirty"
        class="dirty-indicator"
        title="Unsaved changes"
      >●</span>
    </div>
  </div>
</template>

<style scoped src="../assets/styles/app-toolbar.css"></style>