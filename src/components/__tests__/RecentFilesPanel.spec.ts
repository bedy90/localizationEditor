import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import RecentFilesPanel from '../RecentFilesPanel.vue';

Object.defineProperty(window, 'api', {
  value: {
    recentFiles: { get: vi.fn().mockResolvedValue([]), add: vi.fn(), remove: vi.fn(), clear: vi.fn() },
  },
  writable: true,
});

describe('RecentFilesPanel.vue', () => {
  it('renders correctly', () => {
    const wrapper = mount(RecentFilesPanel, {
      global: {
        plugins: [createPinia()],
      },
    });
    expect(wrapper.exists()).toBe(true);
  });
});
