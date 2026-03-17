<script setup lang="ts">
import { watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTranslationStore } from '../store/translationStore';
import { useAppStore } from '../store/appStore';

const { t } = useI18n();
const translationStore = useTranslationStore();
const appStore = useAppStore();

watch(
  () => ({
    name: translationStore.filters.name,
    module: translationStore.filters.module,
    value: translationStore.filters.value,
  }),
  (newVal) => {
    appStore.setFilterState(newVal);
  },
);
</script>

<template>
  <div class="search-panel">
    <header class="panel-header">
      <h3>{{ t('titleSearchTranslations') }}</h3>
    </header>
    <div class="search-fields">
      <div class="field">
        <!-- <label for="search-name">Name</label> -->
        <input
          id="search-name"
          v-model="translationStore.filters.name"
          type="text"
          :placeholder="t('phSearchByName')"
          class="filter-input"
        >
      </div>
      <div class="field">
        <!-- <label for="search-module">Module</label> -->
        <input
          id="search-module"
          v-model="translationStore.filters.module"
          type="text"
          :placeholder="t('phSearchByModule')"
          class="filter-input"
        >
      </div>
      <div class="field">
        <!-- <label for="search-value">Value</label> -->
        <input
          id="search-value"
          v-model="translationStore.filters.value"
          type="text"
          :placeholder="t('phSearchByValue')"
          class="filter-input"
        >
      </div>
    </div>
  </div>
</template>

<style scoped src="../assets/styles/translation-search.css"></style>