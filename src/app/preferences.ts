const THEME_KEY = 'pbe-theme';
const MARKET_KEY = 'pbe-market';

type Theme = 'light' | 'dark';

/** Document con la extensión opcional de View Transitions API. */
type DocumentWithViewTransitions = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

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

function applyTheme(next: Theme): Theme {
  document.documentElement.dataset.theme = next;
  write(THEME_KEY, next);
  return next;
}

export function readTheme(): Theme | null {
  return read(THEME_KEY, ['light', 'dark'] as const);
}

export function toggleTheme(): Theme {
  const current = document.documentElement.dataset.theme ?? readTheme();
  return applyTheme(current === 'dark' ? 'light' : 'dark');
}

/**
 * Alterna el tema con un fundido suave entre estados mediante View Transitions API
 * (solo `opacity`, `--motion-base` y `prefers-reduced-motion`). En navegadores sin
 * soporte o con movimiento reducido, aplica el cambio de forma inmediata.
 */
export function toggleThemeAnimated(): Theme {
  const current = document.documentElement.dataset.theme ?? readTheme();
  const next: Theme = current === 'dark' ? 'light' : 'dark';
  const doc = document as DocumentWithViewTransitions;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  if (!reduced && typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(() => {
      applyTheme(next);
    });
    return next;
  }
  return applyTheme(next);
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
