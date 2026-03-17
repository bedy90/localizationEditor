<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useTranslationStore } from '../store/translationStore';

const { t } = useI18n();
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
    t('titleDeleteTranslationConfirm'),
    t('lblDeleteTranslationDesc', { name: translationStore.selectedTranslation?.Name }),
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
      {{ t('btnAddTranslation') }}
    </button>
    <button
      :disabled="translationStore.selectedTranslationIndex < 0"
      class="action-btn"
      @click="edit"
    >
      {{ t('btnEdit') }}
    </button>
    <button
      :disabled="translationStore.selectedTranslationIndex < 0"
      class="action-btn danger"
      @click="deleteTranslation"
    >
      {{ t('btnDelete') }}
    </button>
  </div>
</template>

<style scoped src="../assets/styles/translation-table-toolbar.css"></style>
