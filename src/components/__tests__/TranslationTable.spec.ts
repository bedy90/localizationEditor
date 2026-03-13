import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import TranslationTable from '../TranslationTable.vue';

// Mock window.api just in case
Object.defineProperty(window, 'api', {
  value: { dialog: { showMessageBox: vi.fn() } },
  writable: true,
});

describe('TranslationTable.vue', () => {
  it('renders correctly', () => {
    const wrapper = mount(TranslationTable, {
      global: {
        plugins: [createPinia()],
      },
    });
    expect(wrapper.exists()).toBe(true);
  });
});
