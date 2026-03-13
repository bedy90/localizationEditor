<script setup lang="ts">
import { useAppStore } from '../store/appStore';
import { useTranslationStore } from '../store/translationStore';

const appStore = useAppStore();
const translationStore = useTranslationStore();

async function openRecentFile(path: string) {
  try {
    const result = await window.api.file.read(path);
    if (result.success) {
      translationStore.loadTranslations(result.content, path);
      appStore.addToHistory(path, result.fileName);
    } else if (result.error === 'ENOENT') {
      await window.api.dialog.error('File Not Found', 'The file no longer exists. It will be removed from your recent files.');
      appStore.removeFromHistory(path);
    } else {
      await window.api.dialog.error('Error', result.message || 'Failed to open file');
    }
  } catch (error) {
    console.error('Error opening file:', error);
    await window.api.dialog.error('Error', 'Failed to open file');
  }
}

function formatDate(date: Date | string): string {
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleString();
  } catch {
    return 'unknown';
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
    <h3>Recent Files</h3>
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

<style scoped>
.recent-files {
  padding: 1rem;
  background: var(--form-element-background-color);
  border-radius: 0.5rem;
  margin-bottom: 1rem;
}

.recent-files h3 {
  margin-top: 0;
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
}

.file-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: var(--body-background);
  border-radius: 0.25rem;
  border-left: 3px solid var(--link-color);
}

.file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.file-name {
  background: none;
  border: none;
  color: var(--link-color);
  cursor: pointer;
  padding: 0;
  text-align: left;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-name:hover {
  text-decoration: underline;
}

.file-time {
  font-size: 0.8rem;
  color: var(--muted-color);
}

.remove-btn {
  background: none;
  border: none;
  color: var(--muted-color);
  cursor: pointer;
  padding: 0;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.remove-btn:hover {
  color: #dc3545;
}
</style>
