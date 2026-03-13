<script setup lang="ts">
import { useAppStore } from '../store/appStore';
import { useTranslationStore } from '../store/translationStore';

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

      await window.api.dialog.alert('Success', 'File saved successfully');
    }
  } catch (error) {
    console.error('Error saving file:', error);
    await window.api.dialog.error('Error', 'Failed to save file');
  }
}

function goHome() {
  // keep behaviour for Home button
  if (translationStore.isDirty) {
    window.api.dialog.confirm(
      'Unsaved Changes',
      'You have unsaved changes. Going home will discard them. Continue?',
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
      'Unsaved Changes',
      'You have unsaved changes. Closing will discard them. Continue?',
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
      'Unsaved Changes',
      'You have unsaved changes. Do you want to save them before quitting?',
    );
    if (confirmed) {
      await saveFile();
    }
  } else {
    confirmed = await window.api.dialog.confirm(
      'Quit Application',
      'Are you sure you want to exit?',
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
      <h1>📋 Translation Manager</h1>
      <div class="nav-buttons">
        <button
          class="nav-btn"
          @click="goHome"
        >
          🏠 Home
        </button>
        <button
          v-if="translationStore.filePath && translationStore.filePath !== 'settings'"
          class="nav-btn"
          @click="openSettings"
        >
          ⚙️ Settings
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
        💾 Save
      </button>
      <button
        class="btn-action"
        @click="closeFile"
      >
        🗙 Close
      </button>
      <button
        class="btn-action btn-quit"
        @click="quitApp"
      >
        ❌ Quit
      </button>
      <span
        v-if="translationStore.isDirty"
        class="dirty-indicator"
        title="Unsaved changes"
      >●</span>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  justify-content: space-between;
  align-items: center;
  /* padding: 0.8rem 1rem; */
  background: linear-gradient(135deg, var(--form-element-background-color) 0%, var(--button-background-color) 100%);
  color: white;
  border-bottom: 2px solid var(--border-color);
  gap: 1rem;
  flex-wrap: wrap;
}

.left-section {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.left-section h1 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  flex-shrink: 0;
}

.nav-buttons {
  display: flex;
  gap: 0.4rem;
}

.nav-btn {
  padding: 0.3rem 0.6rem;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 0.2rem;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.85rem;
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
}

.actions {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
  align-items: center;
}

.btn-action {
  padding: 0.5rem 0.8rem;
  border: none;
  border-radius: 0.25rem;
  background: var(--button-background-color);
  color: var(--button-color);
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
  font-size: 0.9rem;
}

.btn-action:hover:not(:disabled) {
  background: var(--link-color);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.btn-action:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-quit {
  background: #dc3545;
}

.btn-quit:hover:not(:disabled) {
  background: #c82333;
}

.dirty-indicator {
  font-size: 0.9rem;
  color: #ffc107;
  animation: pulse 0.5s infinite;
  margin-left: 0.3rem;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* Responsive */
@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }

  .left-section {
    justify-content: space-between;
  }

  .actions {
    justify-content: center;
  }

  .nav-buttons {
    order: 2;
  }
}
</style>