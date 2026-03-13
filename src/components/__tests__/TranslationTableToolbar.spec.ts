import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import TranslationTableToolbar from '../TranslationTableToolbar.vue';

// Mock window.api just in case
Object.defineProperty(window, 'api', {
  value: {},
  writable: true,
});

describe('TranslationTableToolbar.vue', () => {
  it('renders correctly', () => {
    const wrapper = mount(TranslationTableToolbar, {
      global: {
        plugins: [createPinia()],
      },
    });
    expect(wrapper.exists()).toBe(true);
  });
});
