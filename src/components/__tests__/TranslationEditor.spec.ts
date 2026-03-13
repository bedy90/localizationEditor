import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import TranslationEditor from '../TranslationEditor.vue';

Object.defineProperty(window, 'api', {
  value: { dialog: { error: vi.fn(), showMessageBox: vi.fn() } },
  writable: true,
});

describe('TranslationEditor.vue', () => {
  it('renders correctly', () => {
    const wrapper = mount(TranslationEditor, {
      global: {
        plugins: [createPinia()],
      },
    });
    expect(wrapper.exists()).toBe(true);
  });
});
