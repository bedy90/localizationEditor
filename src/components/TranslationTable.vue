<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTranslationStore } from '../store/translationStore';
import { Translation } from '../models/translation';

const { t } = useI18n();
const translationStore = useTranslationStore();
const lastClickTime = ref(0);

function selectRow(_filteredIndex: number, translation: Translation) {
  const now = Date.now();
  const actualIndex = translationStore.translations.indexOf(translation);

  // Double-click detection
  if (translationStore.selectedTranslationIndex === actualIndex && now - lastClickTime.value < 300) {
    translationStore.startEditingTranslation(actualIndex);
  }

  // update store selection so toolbar reacts
  translationStore.selectTranslation(actualIndex);
  lastClickTime.value = now;
}

function getModulesList(translation: Translation): string {
  return translation.Modules.join(', ');
}

function getValuePreview(translation: Translation): string {
  if (!translation.Values || translation.Values.length === 0) return t('lblNoValues');
  return translation.Values.map(v => `${v.LangCode}: ${v.Value}`).join(' | ');
}
</script>

<template>
  <div class="table-wrapper">
    <table>
      <thead>
        <tr>
          <th>{{ t('lblName') }}</th>
          <th>{{ t('lblModules') }}</th>
          <th>{{ t('lblValues') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(translation, index) in translationStore.filteredTranslations"
          :key="index"
          :class="{
            'zebra-even': index % 2 === 0,
            'zebra-odd': index % 2 === 1,
            selected: translationStore.selectedTranslationIndex === translationStore.translations.indexOf(translation)
          }"
          class="clickable-row"
          @click="selectRow(index, translation)"
        >
          <td class="name-cell">
            {{ translation.Name }}
          </td>
          <td class="module-cell">
            {{ getModulesList(translation) }}
          </td>
          <td class="value-cell">
            {{ getValuePreview(translation) }}
          </td>
        </tr>
      </tbody>
    </table>
    <div
      v-if="translationStore.filteredTranslations.length === 0"
      class="empty-state"
    >
      <p>{{ t('lblNoTranslationsFound') }}</p>
    </div>
  </div>
</template>

<style scoped src="../assets/styles/translation-table.css"></style>