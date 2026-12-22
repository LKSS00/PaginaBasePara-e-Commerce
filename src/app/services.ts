import { createCartStore } from '../core/cart';
import { createHttpCatalogProvider, createMockCatalogProvider } from '../core/catalog';
import { createMockPaymentProvider } from '../core/payment';
import { products } from '../content/products';

/**
 * Instancias compartidas de la aplicación. `VITE_CATALOG_URL` permite activar un
 * catálogo JSON/API sin modificar ninguna feature; por defecto se usan mocks locales.
 */
export const catalogProvider = import.meta.env.VITE_CATALOG_URL
  ? createHttpCatalogProvider(import.meta.env.VITE_CATALOG_URL)
  : createMockCatalogProvider(products);
export const cart = createCartStore();
export const paymentProvider = createMockPaymentProvider();
