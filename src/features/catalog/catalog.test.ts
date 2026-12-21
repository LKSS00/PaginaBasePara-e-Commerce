import { describe, expect, it, vi } from 'vitest';
import { filterProducts } from './filter-products';
import { createCatalogPage } from './catalog-page';
import { products } from '../../content/products';
import type { CatalogProvider } from '../../core/contracts';
import { createTranslator } from '../../core/i18n';

const t = createTranslator('es');
const market = { code: 'es-ES', currency: 'EUR', locale: 'es-ES' };
const provider: CatalogProvider = {
  async listProducts() {
    return products;
  },
  async getProduct(id) {
    return products.find((product) => product.id === id);
  },
};

describe('filterProducts', () => {
  it('filtra sin distinguir acentos ni mayúsculas', () => {
    const result = filterProducts(products, 'LAMPARA', 'featured');
    expect(result.map((product) => product.id)).toEqual(['lampara-escritorio']);
  });

  it('ordena por precio en ambos sentidos sin mutar el original', () => {
    expect(filterProducts(products, '', 'price-asc').map((p) => p.priceInMinorUnits)).toEqual([
      1200, 4500, 7900,
    ]);
    expect(filterProducts(products, '', 'price-desc').map((p) => p.priceInMinorUnits)).toEqual([
      7900, 4500, 1200,
    ]);
    expect(products[0]?.id).toBe('mochila-urbana');
  });

  it('devuelve una lista vacía cuando no hay coincidencias', () => {
    expect(filterProducts(products, 'inexistente', 'featured')).toEqual([]);
  });
});

describe('createCatalogPage', () => {
  it('muestra skeleton accesible y sustituye por tarjetas con enlace al detalle', async () => {
    const section = createCatalogPage({
      provider,
      query: '',
      sort: 'featured',
      locale: 'es',
      market,
      t,
      onAdd: vi.fn(),
    });
    document.body.append(section);

    const grid = section.querySelector<HTMLElement>('.product-grid')!;
    expect(grid.getAttribute('aria-busy')).toBe('true');
    expect(grid.getAttribute('aria-hidden')).toBe('true');
    expect(section.querySelector('.loading-status')?.getAttribute('role')).toBe('status');
    expect(section.querySelector('.loading-status')?.textContent).toContain('Cargando');

    await vi.waitFor(() => {
      expect(grid.querySelectorAll('.product-grid__item')).toHaveLength(3);
      expect(grid.hasAttribute('aria-busy')).toBe(false);
    });
    expect(section.querySelector('.loading-status')?.textContent).toBe('');

    expect(grid.querySelector('.product-card__link')?.getAttribute('href')).toBe(
      '#/producto/mochila-urbana',
    );
  });

  it('muestra estado vacío accesible', async () => {
    const section = createCatalogPage({
      provider,
      query: 'no-existe',
      sort: 'featured',
      locale: 'es',
      market,
      t,
      onAdd: vi.fn(),
    });
    document.body.append(section);
    await vi.waitFor(() => {
      expect(section.querySelector('.catalog-empty')?.textContent).toContain('No hay productos');
    });
  });
});
