import type { Product } from '../../core/contracts';
import type { SortOption } from '../../app/router';

export const CATALOG_PAGE_SIZE = 4;

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase();
}

/** Filtra por texto y facetas de categoría, y ordena por precio. Función pura y testeable. */
export function filterProducts(
  products: Product[],
  query: string,
  sort: SortOption,
  categories: string[] = [],
): Product[] {
  const needle = normalize(query.trim());
  const result = products.filter((product) => {
    if (categories.length > 0 && !categories.includes(product.category ?? '')) return false;
    if (!needle) return true;
    const haystack = [...Object.values(product.title), ...Object.values(product.description)].join(
      ' ',
    );
    return normalize(haystack).includes(needle);
  });

  if (sort === 'price-asc') return result.sort((a, b) => a.priceInMinorUnits - b.priceInMinorUnits);
  if (sort === 'price-desc')
    return result.sort((a, b) => b.priceInMinorUnits - a.priceInMinorUnits);
  return result;
}

/** Acota el número de resultados por página y normaliza el número de página solicitado. */
export function paginateProducts<T>(
  items: T[],
  page: number,
  pageSize = CATALOG_PAGE_SIZE,
): { items: T[]; page: number; pages: number; total: number } {
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Number.isFinite(page) ? Math.min(Math.max(1, Math.floor(page)), pages) : 1;
  const start = (current - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page: current, pages, total: items.length };
}
