import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

function createMockSocket() {
  return {
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    disconnect: vi.fn(),
    close: vi.fn(),
    removeAllListeners: vi.fn(),
    connected: false
  };
}

vi.mock('socket.io-client', () => {
  const io = vi.fn(() => createMockSocket());
  return { io, default: io };
});

beforeEach(() => {
  if (typeof window !== 'undefined') {
    window.confirm = vi.fn(() => true);
    window.alert = vi.fn();
    window.scrollTo = vi.fn();

    if (!window.matchMedia) {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: vi.fn().mockImplementation((query) => ({
          matches: false,
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn()
        }))
      });
    }

    if (!window.ResizeObserver) {
      window.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  }

  if (typeof navigator !== 'undefined') {
    const clipboardStub = {
      writeText: vi.fn().mockResolvedValue(undefined),
      readText: vi.fn().mockResolvedValue('')
    };
    Object.defineProperty(navigator, 'clipboard', {
      value: clipboardStub,
      writable: true,
      configurable: true
    });
  }
});

afterEach(() => {
  cleanup();
  try {
    localStorage.clear();
  } catch {
    // ignore
  }
  try {
    sessionStorage.clear();
  } catch {
    // ignore
  }
  vi.restoreAllMocks();
});
