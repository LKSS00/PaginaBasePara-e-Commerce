import { domainEvents } from './event-bus';
import type { CartStore, Product } from './contracts';

/** Carrito en memoria (persistencia en localStorage se añadirá como adaptador). */
export function createCartStore(): CartStore {
  const items: Product[] = [];
  return {
    add(product) {
      items.push(product);
      domainEvents.emit('cart:item-added', { productId: product.id });
    },
    items() {
      return [...items];
    },
    total() {
      return items.reduce((sum, product) => sum + product.priceInMinorUnits, 0);
    },
  };
}
