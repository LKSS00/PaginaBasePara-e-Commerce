import { createCartStore } from '../core/cart';
import { createMockCatalogProvider } from '../core/catalog';
import { products } from '../content/products';

/** Instancias compartidas de la aplicación. Se sustituyen por adaptadores reales en capas superiores. */
export const catalogProvider = createMockCatalogProvider(products);
export const cart = createCartStore();
