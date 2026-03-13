<script setup lang="ts">
import AppToolbar from './components/AppToolbar.vue';
import HomeView from './views/HomeView.vue';
import MainView from './views/MainView.vue';
import { useTranslationStore } from './store/translationStore';

const translationStore = useTranslationStore();
</script>

<template>
  <div
    id="app"
    class="app-container"
  >
    <AppToolbar />
    <HomeView v-if="!translationStore.filePath" />
    <MainView v-else />
  </div>
</template>

<style>
@import "@picocss/pico";

:root {
  color-scheme: light;
}

html[data-theme="dark"] {
  color-scheme: dark;
}

/* Custom styles for better dark mode support */
select {
  background-color: var(--form-element-background-color) !important;
  color: var(--form-element-color) !important;
  border-color: var(--border-color) !important;
}

html[data-theme="dark"] select {
  background-color: #2a2a2a !important;
  color: #ffffff !important;
  border-color: #555 !important;
}

html[data-theme="dark"] select option {
  background-color: #2a2a2a !important;
  color: #ffffff !important;
}
</style>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
  margin: 0;
  padding: 0;
}
</style>