<script setup lang="ts">
import { useTranslationStore } from '../store/translationStore';

const translationStore = useTranslationStore();

async function addNew() {
  translationStore.startNewTranslation();
}

function edit() {
  if (translationStore.selectedTranslationIndex >= 0) {
    translationStore.startEditingTranslation(translationStore.selectedTranslationIndex);
  }
}

async function deleteTranslation() {
  if (translationStore.selectedTranslationIndex < 0) {
    return;
  }

  const confirmed = await window.api.dialog.confirm(
    'Delete Translation?',
    `Are you sure you want to delete "${translationStore.selectedTranslation?.Name}"? This action cannot be undone.`,
  );

  if (confirmed) {
    translationStore.deleteTranslation(translationStore.selectedTranslationIndex);
  }
}
</script>

<template>
  <div class="toolbar-table">
    <button
      class="action-btn"
      @click="addNew"
    >
      + Add Translation
    </button>
    <button
      :disabled="translationStore.selectedTranslationIndex < 0"
      class="action-btn"
      @click="edit"
    >
      ✎ Edit
    </button>
    <button
      :disabled="translationStore.selectedTranslationIndex < 0"
      class="action-btn danger"
      @click="deleteTranslation"
    >
      🗑 Delete
    </button>
  </div>
</template>

<style scoped>
.toolbar-table {
  display: flex;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--form-element-background-color);
  border-radius: 0.5rem;
  /* margin-bottom: 1rem; */
  flex-wrap: wrap;
}

.action-btn {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
  background: var(--button-background-color);
  color: var(--button-color);
  cursor: pointer;
  transition: background-color 0.2s;
}

.action-btn:hover:not(:disabled) {
  background: var(--button-hover-background-color);
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn.danger:hover:not(:disabled) {
  background: #dc3545;
  border-color: #dc3545;
  color: white;
}
</style>
