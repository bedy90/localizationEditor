<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useAppStore } from '../store/appStore';
import { useTranslationStore } from '../store/translationStore';

const { t } = useI18n();
const appStore = useAppStore();
const translationStore = useTranslationStore();

async function openRecentFile(path: string) {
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

function formatDate(date: Date | string): string {
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleString();
  } catch {
    return t('lblUnknown');
  }
}

async function removeFromHistory(path: string) {
  appStore.removeFromHistory(path);
}
</script>

<template>
  <div
    v-if="appStore.fileHistory.length > 0"
    class="recent-files"
  >
    <div class="panel-header">
      <h3>{{ t('titleRecentFiles') }}</h3>
    </div>
    <ul class="file-list">
      <li
        v-for="entry in appStore.fileHistory"
        :key="entry.path"
        class="file-item"
      >
        <div class="file-info">
          <button
            class="file-name"
            @click="openRecentFile(entry.path)"
          >
            {{ entry.name }}
          </button>
          <span class="file-time">{{ formatDate(entry.lastOpened) }}</span>
        </div>
        <button
          class="remove-btn"
          title="Remove from history"
          @click="removeFromHistory(entry.path)"
        >
          ×
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped src="../assets/styles/recent-files-panel.css"></style>