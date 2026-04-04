<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useAppStore } from '../store/appStore';
import { useTranslationStore } from '../store/translationStore';
import { format } from 'date-fns';

const { t } = useI18n();
const appStore = useAppStore();
const translationStore = useTranslationStore();

// ... rest of script stays same ...

async function newFile() {
  if (translationStore.isDirty) {
    const confirmed = await window.api.dialog.confirm(
      t('titleUnsavedChanges'),
      t('lblCloseFileDesc'),
    );
    if (!confirmed) return;
  }
  translationStore.reset();
  // Initialize with FR and EN as default languages for new file
  translationStore.availableLanguages = [
    { code: 'fr-CA', name: 'Français (Canada)', flag: '🇨🇦' },
    { code: 'en-US', name: 'Anglais (États-Unis)', flag: '🇺🇸' },
  ];
  translationStore.filePath = 'new';
  translationStore.isNewFile = true;
}

async function openFile() {
  if (translationStore.isDirty) {
    const confirmed = await window.api.dialog.confirm(
      t('titleUnsavedChanges'),
      t('lblCloseFileDesc'),
    );
    if (!confirmed) return;
  }

  const path = await window.api.dialog.openFile();
  if (!path) return;

  try {
    const result = await window.api.file.read(path);
    if (result.success) {
      translationStore.loadTranslations(result.content, path);
      appStore.addToHistory(path, result.fileName);
    } else {
      await window.api.dialog.error(t('titleError'), result.message || t('errFailedToOpenFile'));
    }
  } catch (error) {
    console.error('Error opening file:', error);
    await window.api.dialog.error(t('titleError'), t('errFailedToOpenFile'));
  }
}

async function openRecentFile(path: string) {
  if (translationStore.isDirty) {
    const confirmed = await window.api.dialog.confirm(
      t('titleUnsavedChanges'),
      t('lblCloseFileDesc'),
    );
    if (!confirmed) return;
  }

  try {
    const result = await window.api.file.read(path);
    if (result.success) {
      translationStore.loadTranslations(result.content, path);
      appStore.addToHistory(path, result.fileName);
    } else if (result.error === 'ENOENT') {
      await window.api.dialog.error(t('titleFileNotFound'), t('lblFileRemovedFromRecent'));
      appStore.removeFromHistory(path);
    } else {
      await window.api.dialog.error(t('titleError'), result.message || t('errFailedToOpenFile'));
    }
  } catch (error) {
    console.error('Error opening file:', error);
    await window.api.dialog.error(t('titleError'), t('errFailedToOpenFile'));
  }
}

async function quitApp() {
  if (translationStore.isDirty) {
    const confirmed = await window.api.dialog.confirm(
      t('titleUnsavedChanges'),
      t('lblQuitSaveDesc'),
    );
    if (confirmed) {
      await saveFile();
    }
  }
  appStore.confirmQuit(false);
}

async function saveFile() {
  let isNew = false;
  if (!translationStore.filePath || translationStore.filePath === 'new') {
    const path = await window.api.dialog.saveFile();
    if (!path) return;
    translationStore.filePath = path;
    isNew = true;
  }

  try {
    const content = translationStore.exportToJson();
    const result = await window.api.file.write(translationStore.filePath, content);
    if (result.success) {
      translationStore.markClean();

      if (isNew) {
        const fileName = translationStore.filePath.split(/[/\\]/).pop() || translationStore.filePath;
        appStore.addToHistory(translationStore.filePath, fileName);
      }

      await window.api.dialog.alert(t('titleSuccess'), t('titleSuccess'));
    }
  } catch (error) {
    console.error('Error saving file:', error);
    await window.api.dialog.error(t('titleError'), t('errFailedToSaveFile'));
  }
}

function formatDate(date: Date | string): string {
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'MMM dd, yyyy HH:mm');
  } catch {
    return t('lblUnknown');
  }
}
</script>

<template>
  <div class="home-view">
    <div class="welcome-section">
      <div class="welcome-content">
        <h1 class="welcome-title">
          <span class="icon">📋</span>
          {{ t('appTitle') }}
        </h1>
        <p class="welcome-subtitle">
          {{ t('lblManageEase') }}
        </p>
        <div class="welcome-actions">
          <button
            class="btn-primary"
            @click="newFile"
          >
            <span class="icon">📄</span>
            {{ t('btnNewFile') }}
          </button>
          <button
            class="btn-secondary"
            @click="openFile"
          >
            <span class="icon">📂</span>
            {{ t('btnOpenFile') }}
          </button>
          <button
            class="btn-quit"
            @click="quitApp"
          >
            <span class="icon">❌</span>
            {{ t('btnQuit') }}
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="appStore.fileHistory.length > 0"
      class="recent-files"
    >
      <h3>{{ t('titleRecentFiles') }}</h3>
      <div class="file-list">
        <button
          v-for="entry in appStore.fileHistory"
          :key="entry.path"
          class="file-item"
          @click="openRecentFile(entry.path)"
        >
          <div class="file-info">
            <span class="file-name">{{ entry.name }}</span>
            <span class="file-time">{{ formatDate(entry.lastOpened) }}</span>
          </div>
          <span class="file-arrow">→</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped src="../assets/styles/home-view.css"></style>