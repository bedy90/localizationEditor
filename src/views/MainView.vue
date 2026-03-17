<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTranslationStore } from '../store/translationStore';
import TranslationSearch from '../components/TranslationSearch.vue';
import TranslationTable from '../components/TranslationTable.vue';
import TranslationTableToolbar from '../components/TranslationTableToolbar.vue';
import TranslationEditor from '../components/TranslationEditor.vue';
import SettingsPanel from '../components/SettingsPanel.vue';

const { t } = useI18n();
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
        <h2>{{ t('titleNoFileOpened') }}</h2>
        <p>{{ t('lblUseToolbarToOpen') }}</p>
      </div>
    </div>

    <TranslationEditor />
  </div>
</template>

<style scoped src="../assets/styles/main-view.css"></style>

