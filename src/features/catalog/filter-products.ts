import type { Product } from '../../core/contracts';
import type { SortOption } from '../../app/router';

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase();
}

/** Filtra por texto en cualquier idioma y ordena por precio. Función pura y testeable. */
export function filterProducts(products: Product[], query: string, sort: SortOption): Product[] {
  const needle = normalize(query.trim());
  const result = needle
    ? products.filter((product) => {
        const haystack = [
          ...Object.values(product.title),
          ...Object.values(product.description),
        ].join(' ');
        return normalize(haystack).includes(needle);
      })
    : [...products];

  if (sort === 'price-asc') return result.sort((a, b) => a.priceInMinorUnits - b.priceInMinorUnits);
  if (sort === 'price-desc')
    return result.sort((a, b) => b.priceInMinorUnits - a.priceInMinorUnits);
  return result;
}
