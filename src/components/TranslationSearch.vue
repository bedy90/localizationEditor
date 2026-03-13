<script setup lang="ts">
import { watch } from 'vue';
import { useTranslationStore } from '../store/translationStore';
import { useAppStore } from '../store/appStore';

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
    <h3>Search Translations</h3>
    <div class="search-fields">
      <div class="field">
        <!-- <label for="search-name">Name</label> -->
        <input
          id="search-name"
          v-model="translationStore.filters.name"
          type="text"
          placeholder="Search by name..."
        >
      </div>
      <div class="field">
        <!-- <label for="search-module">Module</label> -->
        <input
          id="search-module"
          v-model="translationStore.filters.module"
          type="text"
          placeholder="Search by module..."
        >
      </div>
      <div class="field">
        <!-- <label for="search-value">Value</label> -->
        <input
          id="search-value"
          v-model="translationStore.filters.value"
          type="text"
          placeholder="Search by value..."
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
.search-panel {
  /* padding: 1rem; */
  background: var(--form-element-background-color);
  border-radius: 0.5rem;
  margin-bottom: 0.5rem;
}

.search-panel h3 {
  margin-top: 0;
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
}

.search-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.field label {
  font-size: 0.85rem;
  font-weight: 600;
}

.field input {
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
}
</style>
