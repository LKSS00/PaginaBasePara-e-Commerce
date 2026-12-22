import { describe, expect, it, vi } from 'vitest';
import { filterProducts, paginateProducts } from './filter-products';
import { createCatalogPage } from './catalog-page';
import { products } from '../../content/products';
import type { CatalogProvider } from '../../core/contracts';
import { createTranslator } from '../../core/i18n';
import { expectNoA11yViolations } from '../../../tests/setup';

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
    const asc = filterProducts(products, '', 'price-asc').map((p) => p.priceInMinorUnits);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = filterProducts(products, '', 'price-desc').map((p) => p.priceInMinorUnits);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
    expect(products[0]?.id).toBe('mochila-urbana');
  });

  it('filtra por facetas de categoría combinadas con el texto', () => {
    const result = filterProducts(products, '', 'featured', ['accesorios', 'papeleria']);
    expect(result.map((p) => p.id)).toEqual([
      'mochila-urbana',
      'cuaderno-a5',
      'bolsa-portatil',
      'set-boligrafos',
    ]);
    expect(filterProducts(products, 'cuaderno', 'featured', ['iluminacion'])).toEqual([]);
  });

  it('devuelve una lista vacía cuando no hay coincidencias', () => {
    expect(filterProducts(products, 'inexistente', 'featured')).toEqual([]);
  });
});

describe('paginateProducts', () => {
  it('divide los resultados y acota la página solicitada', () => {
    const first = paginateProducts(products, 1, 4);
    expect(first.items).toHaveLength(4);
    expect(first.page).toBe(1);
    expect(first.pages).toBe(2);
    expect(first.total).toBe(6);
    expect(paginateProducts(products, 2, 4).items).toHaveLength(2);
    expect(paginateProducts(products, 99, 4).page).toBe(2);
    expect(paginateProducts(products, 0, 4).page).toBe(1);
  });
});

describe('createCatalogPage', () => {
  it('muestra skeleton accesible y sustituye por la primera página de tarjetas', async () => {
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
      expect(grid.querySelectorAll('.product-grid__item')).toHaveLength(4);
      expect(grid.hasAttribute('aria-busy')).toBe(false);
    });
    expect(section.querySelector('.loading-status')?.textContent).toBe('');
    expect(section.querySelector('.catalog-count')?.textContent).toBe('6 productos');
    expect(section.querySelector('.catalog-pagination a[rel="next"]')).not.toBeNull();
    expect(grid.querySelector('.product-card__link')?.getAttribute('href')).toBe(
      '#/producto/mochila-urbana',
    );
    await expectNoA11yViolations(section);
  });

  it('aplica facetas de categoría y muestra el enlace para quitarlas', async () => {
    const section = createCatalogPage({
      provider,
      query: '',
      sort: 'featured',
      categories: ['iluminacion'],
      locale: 'es',
      market,
      t,
      onAdd: vi.fn(),
    });
    document.body.append(section);
    await vi.waitFor(() => {
      expect(section.querySelectorAll('.product-grid__item')).toHaveLength(2);
    });
    expect(section.querySelector('.catalog-filters a')?.textContent).toBe('Quitar filtros');
    expect(section.querySelector('.catalog-count')?.textContent).toBe('2 productos');
    expect(section.querySelector('.catalog-pagination a')).toBeNull();
    expect(
      section.querySelector<HTMLInputElement>('.catalog-filter input[value="iluminacion"]')
        ?.checked,
    ).toBe(true);
  });

  it('muestra un error accesible si el proveedor falla', async () => {
    const section = createCatalogPage({
      provider: {
        listProducts: async () => {
          throw new Error('sin red');
        },
        getProduct: async () => undefined,
      },
      query: '',
      sort: 'featured',
      locale: 'es',
      market,
      t,
      onAdd: vi.fn(),
    });
    document.body.append(section);
    await vi.waitFor(() => {
      expect(section.querySelector('[role="alert"]')?.textContent).toBe(
        'No se pudo cargar el catálogo.',
      );
    });
    expect(section.querySelector('.product-grid')?.hasAttribute('aria-busy')).toBe(false);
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
