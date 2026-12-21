import type { CatalogProvider, Product } from './contracts';

/** Adaptador de catálogo en memoria. Se sustituye por CMS/API sin tocar las features. */
export function createMockCatalogProvider(products: Product[]): CatalogProvider {
  return {
    async listProducts() {
      return products;
    },
    async getProduct(id) {
      return products.find((product) => product.id === id);
    },
  };
}
