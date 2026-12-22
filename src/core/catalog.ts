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

function isLocalizedRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((entry) => typeof entry === 'string')
  );
}

/** Comprueba la forma mínima de un producto antes de entregarlo a la UI. */
export function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    isLocalizedRecord(item.title) &&
    isLocalizedRecord(item.description) &&
    typeof item.priceInMinorUnits === 'number' &&
    Number.isFinite(item.priceInMinorUnits) &&
    typeof item.image === 'string' &&
    isLocalizedRecord(item.imageAlt)
  );
}

/**
 * Adaptador HTTP para un endpoint JSON que devuelve un array de `Product`.
 * `getProduct` reutiliza `listProducts` (sin caché) para no exigir un endpoint por id.
 */
export function createHttpCatalogProvider(
  url: string,
  fetchImpl: typeof fetch = fetch,
): CatalogProvider {
  return {
    async listProducts() {
      const response = await fetchImpl(url);
      if (!response.ok) throw new Error(`Error al cargar el catálogo: ${response.status}`);
      const data: unknown = await response.json();
      return Array.isArray(data) ? data.filter(isProduct) : [];
    },
    async getProduct(id) {
      const products = await this.listProducts();
      return products.find((product) => product.id === id);
    },
  };
}
