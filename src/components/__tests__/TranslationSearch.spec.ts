import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import TranslationSearch from '../TranslationSearch.vue';

// Mock window.api just in case
Object.defineProperty(window, 'api', {
  value: {},
  writable: true,
});

describe('TranslationSearch.vue', () => {
  it('renders correctly', () => {
    const wrapper = mount(TranslationSearch, {
      global: {
        plugins: [createPinia()],
      },
    });
    expect(wrapper.exists()).toBe(true);
  });
});
