import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import SettingsPanel from '../SettingsPanel.vue';

Object.defineProperty(window, 'api', {
  value: { dialog: { error: vi.fn() } },
  writable: true,
});

describe('SettingsPanel.vue', () => {
  it('renders correctly', () => {
    const wrapper = mount(SettingsPanel, {
      global: {
        plugins: [createPinia()],
      },
    });
    expect(wrapper.exists()).toBe(true);
  });
});
