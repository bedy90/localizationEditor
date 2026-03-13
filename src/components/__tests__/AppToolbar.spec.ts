import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import AppToolbar from '../AppToolbar.vue';

// Mock window.api if used by the component
Object.defineProperty(window, 'api', {
  value: {
    dialog: { showOpenDialog: vi.fn(), showSaveDialog: vi.fn(), showErrorBox: vi.fn() },
    invoke: vi.fn(),
  },
  writable: true,
});

describe('AppToolbar.vue', () => {
  it('renders correctly', () => {
    const wrapper = mount(AppToolbar, {
      global: {
        plugins: [createPinia()],
      },
    });
    expect(wrapper.exists()).toBe(true);
  });
});
