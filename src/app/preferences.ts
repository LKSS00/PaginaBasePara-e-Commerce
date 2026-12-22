const THEME_KEY = 'pbe-theme';
const MARKET_KEY = 'pbe-market';

type Theme = 'light' | 'dark';

function read<T extends string>(key: string, allowed: readonly T[]): T | null {
  try {
    const value = localStorage.getItem(key);
    return allowed.find((item) => item === value) ?? null;
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Persistencia opcional (modo privado, cuota agotada...).
  }
}

export function readTheme(): Theme | null {
  return read(THEME_KEY, ['light', 'dark'] as const);
}

export function toggleTheme(): Theme {
  const current = document.documentElement.dataset.theme ?? readTheme();
  const next: Theme = current === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  write(THEME_KEY, next);
  return next;
}

export function readMarket(): string | null {
  try {
    return localStorage.getItem(MARKET_KEY);
  } catch {
    return null;
  }
}

export function saveMarket(code: string): void {
  write(MARKET_KEY, code);
}
