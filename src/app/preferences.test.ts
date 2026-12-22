import { beforeEach, describe, expect, it } from 'vitest';
import { readMarket, readTheme, saveMarket, toggleTheme } from './preferences';

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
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
});
