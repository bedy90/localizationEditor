<script setup lang="ts">
import { computed } from 'vue';
import { useTranslationStore } from '../store/translationStore';
import TranslationSearch from '../components/TranslationSearch.vue';
import TranslationTable from '../components/TranslationTable.vue';
import TranslationTableToolbar from '../components/TranslationTableToolbar.vue';
import TranslationEditor from '../components/TranslationEditor.vue';
import SettingsPanel from '../components/SettingsPanel.vue';

const translationStore = useTranslationStore();

const isFileOpen = computed(() => {
  // any truthy path that's not the settings placeholder counts as an open document
  return translationStore.filePath && translationStore.filePath !== 'settings';
});
const showSettings = computed(() => translationStore.filePath === 'settings');
</script>

<template>
  <div class="main-view">
    <div
      v-if="showSettings"
      class="settings-view"
    >
      <SettingsPanel />
    </div>

    <div
      v-else-if="isFileOpen"
      class="translation-view"
    >
      <div class="search-section">
        <TranslationSearch />
      </div>

      <div class="table-section">
        <TranslationTableToolbar />
        <div class="table-container">
          <TranslationTable />
        </div>
      </div>
    </div>

    <div
      v-else
      class="empty-state"
    >
      <div class="empty-content">
        <h2>No file opened</h2>
        <p>Use the toolbar to create or open a translation file</p>
      </div>
    </div>

    <TranslationEditor />
  </div>
</template>

<style scoped>
.main-view {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--body-background-color);
}

.settings-view {
  flex: 1;
  overflow-y: auto;
}

.translation-view {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden; /* Prevent global scrolling */
}

.search-section {
  flex-shrink: 0;
  padding: 0.5rem 0 0.5rem 0;
  background: var(--form-element-background-color);
  border-bottom: 1px solid var(--border-color);
}

.table-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.table-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.empty-content {
  text-align: center;
  max-width: 400px;
}

.empty-content h2 {
  color: var(--heading-color);
  margin-bottom: 1rem;
}

.empty-content p {
  color: var(--muted-color);
}
</style>

