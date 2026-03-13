<script setup lang="ts">
import { useAppStore } from '../store/appStore';
import { useTranslationStore } from '../store/translationStore';
import { format } from 'date-fns';

const appStore = useAppStore();
const translationStore = useTranslationStore();

async function newFile() {
  if (translationStore.isDirty) {
    const confirmed = await window.api.dialog.confirm(
      'Unsaved Changes',
      'You have unsaved changes. Do you want to discard them?',
    );
    if (!confirmed) return;
  }
  translationStore.reset();
  // Initialize with FR and EN as default languages for new file
  translationStore.availableLanguages = [
    { code: 'FR', name: 'Français', flag: '🇫🇷' },
    { code: 'EN', name: 'Anglais', flag: '🇬🇧' },
  ];
  translationStore.filePath = 'new';
  translationStore.isNewFile = true;
}

async function openFile() {
  if (translationStore.isDirty) {
    const confirmed = await window.api.dialog.confirm(
      'Unsaved Changes',
      'You have unsaved changes. Do you want to discard them?',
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
      await window.api.dialog.error('Error', result.message || 'Failed to open file');
    }
  } catch (error) {
    console.error('Error opening file:', error);
    await window.api.dialog.error('Error', 'Failed to open file');
  }
}

async function openRecentFile(path: string) {
  if (translationStore.isDirty) {
    const confirmed = await window.api.dialog.confirm(
      'Unsaved Changes',
      'You have unsaved changes. Do you want to discard them?',
    );
    if (!confirmed) return;
  }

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

async function quitApp() {
  if (translationStore.isDirty) {
    const confirmed = await window.api.dialog.confirm(
      'Unsaved Changes',
      'You have unsaved changes. Do you want to save them before quitting?',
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
      
      await window.api.dialog.alert('Success', 'File saved successfully');
    }
  } catch (error) {
    console.error('Error saving file:', error);
    await window.api.dialog.error('Error', 'Failed to save file');
  }
}

function formatDate(date: Date | string): string {
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'MMM dd, yyyy HH:mm');
  } catch {
    return 'unknown';
  }
}
</script>

<template>
  <div class="home-view">
    <div class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">
          <span class="icon">📋</span>
          Translation Manager
        </h1>
        <p class="hero-subtitle">
          Manage your translation files with ease
        </p>
        <div class="hero-actions">
          <button
            class="btn-primary"
            @click="newFile"
          >
            <span class="icon">📄</span>
            New File
          </button>
          <button
            class="btn-secondary"
            @click="openFile"
          >
            <span class="icon">📂</span>
            Open File
          </button>
          <button
            class="btn-quit"
            @click="quitApp"
          >
            <span class="icon">❌</span>
            Exit
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="appStore.fileHistory.length > 0"
      class="recent-files"
    >
      <h3>Recent Files</h3>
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

<style scoped>
.home-view {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-height: 768px;
  background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
  color: white;
  overflow-y: auto;
  padding: 1rem;
}

.hero-section {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  min-height: 180px;
}

.hero-content {
  text-align: center;
  max-width: 500px;
}

.hero-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.hero-subtitle {
  font-size: 1.1rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}

.hero-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 2rem;
}

.btn-primary, .btn-secondary, .btn-quit {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 120px;
  justify-content: center;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  background: var(--link-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
}

.recent-files {
  flex-shrink: 0;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 0.5rem;
  margin: 1rem 0;
}

.recent-files h3 {
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.file-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 0.25rem;
  border: none;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
}

.file-item:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateX(4px);
}

.file-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
  flex: 1;
}

.file-name {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-time {
  font-size: 0.85rem;
  opacity: 0.8;
}

.file-arrow {
  font-size: 1.2rem;
  opacity: 0.7;
}

.bottom-actions {
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  padding: 1rem 0;
  margin-top: auto;
}

.btn-quit {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.25rem;
  background: #dc3545;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
}

.btn-quit:hover {
  background: #c82333;
  transform: translateY(-1px);
}

.icon {
  font-size: 1.2em;
}

@media (max-width: 1366px) {
  .home-view {
    max-height: 768px;
  }

  .hero-title {
    font-size: 2.2rem;
  }

  .hero-subtitle {
    font-size: 1rem;
  }
}
</style>