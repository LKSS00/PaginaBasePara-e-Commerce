import { afterEach, describe, expect, it, vi } from 'vitest';
import { createProductPage } from './product-page';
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

afterEach(() => {
  document.body.innerHTML = '';
});

function mount(id: string, onAdd = vi.fn()): HTMLElement {
  const page = createProductPage({ provider, id, locale: 'es', market, t, onAdd });
  const main = document.createElement('main');
  main.append(page);
  document.body.append(main);
  return page;
}

describe('createProductPage', () => {
  it('muestra detalle, precio y botón de añadir', async () => {
    const onAdd = vi.fn();
    const page = mount('mochila-urbana', onAdd);
    await vi.waitFor(() => {
      expect(page.querySelector('h1')?.textContent).toBe('Mochila urbana');
      expect(page.querySelector('.product-details__price')?.textContent).toContain('79');
    });
    const add = Array.from(page.querySelectorAll('button')).find(
      (button) => button.textContent === 'Añadir al carrito',
    )!;
    add.click();
    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'mochila-urbana', priceInMinorUnits: 7900 }),
    );
  });

  it('abre y cierra el diálogo nativo de ampliación', async () => {
    const page = mount('mochila-urbana');
    await vi.waitFor(() => {
      expect(page.querySelector('dialog')).not.toBeNull();
    });
    const dialog = page.querySelector('dialog')!;
    expect(dialog.hasAttribute('open')).toBe(false);
    const zoom = Array.from(page.querySelectorAll('button')).find((button) =>
      button.textContent?.startsWith('Ver detalle'),
    )!;
    zoom.click();
    expect(dialog.hasAttribute('open')).toBe(true);
    const close = Array.from(dialog.querySelectorAll('button')).find(
      (button) => button.textContent === 'Cerrar',
    )!;
    close.click();
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('muestra estado no encontrado y enlace de vuelta', async () => {
    const page = mount('inexistente');
    await vi.waitFor(() => {
      expect(page.querySelector('h1')?.textContent).toBe('No encontramos este producto.');
    });
    expect(page.querySelector('a')?.getAttribute('href')).toBe('#/catalogo');
  });

  it('permite cambiar de vista en la galería y de variante con SKU y precio', async () => {
    const onAdd = vi.fn();
    const page = mount('mochila-urbana', onAdd);
    await vi.waitFor(() => {
      expect(page.querySelectorAll('.product-gallery__thumb')).toHaveLength(2);
    });
    const thumbs = Array.from(page.querySelectorAll<HTMLButtonElement>('.product-gallery__thumb'));
    thumbs[1]!.click();
    expect(thumbs[1]!.getAttribute('aria-pressed')).toBe('true');
    expect(page.querySelector<HTMLImageElement>('.product-gallery__main')?.src).toContain(
      'producto-1-detalle.svg',
    );

    const select = page.querySelector<HTMLSelectElement>('#product-variant')!;
    expect(select.options).toHaveLength(3);
    expect(page.querySelector('.product-details__sku')?.textContent).toBe('Referencia: PBE-MOCH-S');
    select.value = 'm';
    select.dispatchEvent(new Event('change'));
    expect(page.querySelector('.product-details__price')?.textContent).toContain('89');
    expect(page.querySelector('.product-details__sku')?.textContent).toBe('Referencia: PBE-MOCH-M');

    const add = Array.from(page.querySelectorAll('button')).find(
      (button) => button.textContent === 'Añadir al carrito',
    )!;
    add.click();
    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'mochila-urbana',
        priceInMinorUnits: 8900,
        title: expect.objectContaining({ es: expect.stringContaining('Talla M') }),
      }),
    );
    await expectNoA11yViolations(page.parentElement!);
  });

  it('muestra un error accesible si el proveedor falla', async () => {
    const broken: CatalogProvider = {
      listProducts: async () => {
        throw new Error('sin red');
      },
      getProduct: async () => {
        throw new Error('sin red');
      },
    };
    const page = createProductPage({
      provider: broken,
      id: 'mochila-urbana',
      locale: 'es',
      market,
      t,
      onAdd: vi.fn(),
    });
    document.body.append(page);
    await vi.waitFor(() => {
      expect(page.querySelector('[role="alert"]')?.textContent).toBe(
        'No se pudo cargar el producto.',
      );
    });
  });

  it('es accesible y muestra productos relacionados', async () => {
    const page = mount('mochila-urbana');
    await vi.waitFor(() => {
      expect(page.querySelectorAll('.product-related .product-card')).toHaveLength(2);
    });
    await expectNoA11yViolations(page.parentElement!);
  });
});
