import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readMarket, readTheme, saveMarket, toggleTheme, toggleThemeAnimated } from './preferences';

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  vi.unstubAllGlobals();
});

describe('preferencias locales', () => {
  it('lee y alterna el tema con persistencia', () => {
    expect(readTheme()).toBeNull();
    expect(toggleTheme()).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('pbe-theme')).toBe('dark');
    expect(toggleTheme()).toBe('light');
    expect(readTheme()).toBe('light');
  });

  it('guarda y lee el mercado seleccionado', () => {
    expect(readMarket()).toBeNull();
    saveMarket('mx-MX');
    expect(readMarket()).toBe('mx-MX');
  });

  it('alterna el tema con View Transitions cuando está disponible', () => {
    const startViewTransition = vi.fn((update: () => void) => {
      update();
      return { finished: Promise.resolve() };
    });
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: startViewTransition,
    });

    expect(toggleThemeAnimated()).toBe('dark');
    expect(startViewTransition).toHaveBeenCalledOnce();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('omite la animación con prefers-reduced-motion', () => {
    const startViewTransition = vi.fn((update: () => void) => {
      update();
      return { finished: Promise.resolve() };
    });
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: startViewTransition,
    });

    expect(toggleThemeAnimated()).toBe('dark');
    expect(startViewTransition).not.toHaveBeenCalled();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
