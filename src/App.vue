<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import AppToolbar from './components/AppToolbar.vue';
import HomeView from './views/HomeView.vue';
import MainView from './views/MainView.vue';
import { useTranslationStore } from './store/translationStore';

const { t } = useI18n();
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
    <div
      v-if="!translationStore.filePath"
      class="welcome-footer"
    >
      {{ t('appWelcome') }}
    </div>
  </div>
</template>

<style src="./assets/styles/app.css"></style>