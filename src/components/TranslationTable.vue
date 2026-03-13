<script setup lang="ts">
import { ref } from 'vue';
import { useTranslationStore } from '../store/translationStore';
import { Translation } from '../models/translation';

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
  if (translation.Values.length === 0) return '(no values)';
  return translation.Values.map(v => `${v.LangCode}: ${v.Value}`).join(' | ');
}
</script>

<template>
  <div class="table-wrapper">
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Modules</th>
          <th>Values</th>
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
      <p>No translations found</p>
    </div>
  </div>
</template>

<style scoped>
.table-wrapper {
  flex: 1;
  overflow-y: scroll;
  overflow-x: auto;
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  background: var(--table-background-color);
}

/* Custom scrollbar styling */
.table-wrapper::-webkit-scrollbar {
  width: 10px;
}

.table-wrapper::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 5px;
}

.table-wrapper::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 5px;
}

.table-wrapper::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

table {
  width: 100%;
  border-collapse: collapse;
  background: transparent;
}

thead {
  position: sticky;
  top: 0;
  background-color: #2a2a2a;
  background-clip: padding-box;
  z-index: 1000;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

th {
  padding: 0.75rem;
  text-align: left;
  font-weight: 600;
  border-bottom: 2px solid #444;
  background-color: #2a2a2a;
  background-clip: padding-box;
  position: relative;
  z-index: 1001;
}

td {
  padding: 0.75rem;
  border-bottom: 1px solid var(--table-border-color);
}

.clickable-row.selected td {
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}

.clickable-row {
  cursor: pointer;
  transition: background-color 0.2s;
}

/* Zebra striping - applied first */
.zebra-even {
  background: rgba(0, 0, 0, 0.03);
}

.zebra-odd {
  background: rgba(0, 0, 0, 0.08);
}

/* Dark theme zebra */
[data-theme="dark"] .zebra-even {
  background: rgba(255, 255, 255, 0.05);
}

[data-theme="dark"] .zebra-odd {
  background: rgba(255, 255, 255, 0.12);
}

/* Hover effect - overrides zebra */
.clickable-row:hover {
  background: rgba(0, 123, 255, 0.1) !important;
}

/* Selected row - bright highlight that overrides everything */
.clickable-row.selected {
  background: linear-gradient(90deg, #007bff 0%, #0056b3 100%) !important;
  color: white !important;
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.2), 0 0 12px rgba(0, 123, 255, 0.4);
  border-left: 4px solid #fff;
  margin: -2px 0; /* Extend highlight to cover top/bottom padding */
  padding: 4px 0; /* Add back padding to maintain spacing */
}

.clickable-row.selected .value-cell,
.clickable-row.selected .name-cell,
.clickable-row.selected .module-cell {
  color: rgba(255, 255, 255, 0.95) !important;
}

.name-cell,
.module-cell,
.value-cell {
  font-size: 0.9rem;
  color: var(--muted-color);
}

.name-cell {
  font-weight: 500;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.module-cell {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.value-cell {
  max-width: 400px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-state {
  padding: 3rem;
  text-align: center;
  color: var(--muted-color);
  font-style: italic;
}

/* Responsive design */
@media (max-width: 768px) {
  th, td {
    padding: 0.5rem;
    font-size: 0.9rem;
  }

  .value-cell {
    max-width: 200px;
  }
}
</style>

