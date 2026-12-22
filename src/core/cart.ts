import { domainEvents } from './event-bus';
import type { CartLine, CartStore, Product } from './contracts';

const STORAGE_KEY = 'pbe-cart';

type StoredLine = { product: Product; quantity: number };

function parseLines(raw: string | null): StoredLine[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (line): line is StoredLine =>
        typeof line === 'object' &&
        line !== null &&
        'product' in line &&
        'quantity' in line &&
        typeof (line as StoredLine).quantity === 'number',
    );
  } catch {
    return [];
  }
}

function readStoredLines(): StoredLine[] {
  try {
    return parseLines(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

/**
 * Carrito persistente en localStorage con líneas agrupadas y sincronización entre
 * pestañas. Es un adaptador local que cumple `CartStore`; un backend puede sustituirlo
 * sin tocar la UI.
 */
export function createCartStore(): CartStore {
  const lines: CartLine[] = readStoredLines();
  const listeners = new Set<() => void>();

  function count(): number {
    return lines.reduce((sum, line) => sum + line.quantity, 0);
  }

  function total(): number {
    return lines.reduce((sum, line) => sum + line.product.priceInMinorUnits * line.quantity, 0);
  }

  function persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Persistencia opcional (modo privado, cuota agotada...).
    }
  }

  function notifyOptions(persistChanges: boolean): void {
    if (persistChanges) persist();
    domainEvents.emit('cart:changed', { count: count(), total: total() });
    for (const listener of listeners) listener();
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEY) return;
      lines.splice(0, lines.length, ...parseLines(event.newValue));
      notifyOptions(false);
    });
  }

  return {
    add(product) {
      const existing = lines.find((line) => line.product.id === product.id);
      if (existing) existing.quantity += 1;
      else lines.push({ product, quantity: 1 });
      domainEvents.emit('cart:item-added', { productId: product.id });
      notifyOptions(true);
    },
    remove(productId) {
      const index = lines.findIndex((line) => line.product.id === productId);
      if (index >= 0) lines.splice(index, 1);
      notifyOptions(true);
    },
    setQuantity(productId, quantity) {
      const line = lines.find((item) => item.product.id === productId);
      if (!line) return;
      if (quantity <= 0) {
        this.remove(productId);
        return;
      }
      line.quantity = Math.floor(quantity);
      notifyOptions(true);
    },
    clear() {
      lines.length = 0;
      notifyOptions(true);
    },
    items() {
      return lines.flatMap((line) => Array.from({ length: line.quantity }, () => line.product));
    },
    lines() {
      return lines.map((line) => ({ ...line }));
    },
    total,
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
