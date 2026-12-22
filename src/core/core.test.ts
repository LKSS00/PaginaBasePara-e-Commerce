import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCartStore } from './cart';
import { createHttpCatalogProvider, createMockCatalogProvider, isProduct } from './catalog';
import { resolveMarket, validateConfig } from './config';
import { domainEvents, EventBus } from './event-bus';
import { createTranslator, formatPrice, localized } from './i18n';
import { createMockPaymentProvider } from './payment';
import { SectionRegistry } from './registry';
import { siteConfig } from '../site.config';
import type { Product } from './contracts';

const sample: Product = {
  id: 'p1',
  title: { es: 'Producto', en: 'Product' },
  description: { es: 'Descripción', en: 'Description' },
  priceInMinorUnits: 1500,
  image: './x.svg',
  imageAlt: { es: 'Imagen', en: 'Image' },
};

beforeEach(() => {
  localStorage.clear();
});

describe('config', () => {
  it('valida la configuración y rechaza mercados por defecto inexistentes', () => {
    expect(validateConfig(siteConfig)).toBe(siteConfig);
    expect(() => validateConfig({ ...siteConfig, defaultMarket: 'xx' })).toThrow(
      /Mercado por defecto/,
    );
  });

  it('resuelve el mercado activo y cae al mercado por defecto', () => {
    expect(resolveMarket(siteConfig, 'mx-MX').currency).toBe('MXN');
    expect(resolveMarket(siteConfig, 'inexistente').code).toBe(siteConfig.defaultMarket);
  });
});

describe('i18n', () => {
  it('traduce y usa fallback al español', () => {
    const t = createTranslator('en');
    expect(t('nav.home')).toBe('Home');
    expect(createTranslator('fr')('nav.home')).toBe('Inicio');
  });

  it('formatea precios según el mercado', () => {
    expect(formatPrice(1500, { code: 'en-US', currency: 'USD', locale: 'en-US' })).toBe('$15.00');
    expect(localized(sample.title, 'en')).toBe('Product');
    expect(localized(sample.title, 'fr')).toBe('Producto');
  });
});

describe('catálogo y carrito', () => {
  it('el proveedor mock expone productos por id', async () => {
    const provider = createMockCatalogProvider([sample]);
    expect(await provider.listProducts()).toEqual([sample]);
    expect((await provider.getProduct('p1'))?.title.es).toBe('Producto');
    expect(await provider.getProduct('otro')).toBeUndefined();
  });

  it('el carrito suma, agrupa cantidades y emite eventos de dominio', () => {
    const added = vi.fn();
    const changed = vi.fn();
    const unsubscribeAdded = domainEvents.on('cart:item-added', added);
    const unsubscribeChanged = domainEvents.on('cart:changed', changed);
    const cart = createCartStore();
    cart.add(sample);
    cart.add(sample);
    expect(cart.items()).toHaveLength(2);
    expect(cart.lines()).toEqual([{ product: sample, quantity: 2 }]);
    expect(cart.total()).toBe(3000);
    expect(added).toHaveBeenCalledTimes(2);
    expect(changed).toHaveBeenCalledWith({ count: 2, total: 3000 });
    unsubscribeAdded();
    unsubscribeChanged();
  });

  it('el carrito persiste entre instancias y permite eliminar y vaciar', () => {
    const first = createCartStore();
    first.add(sample);
    first.setQuantity('p1', 3);
    expect(localStorage.getItem('pbe-cart')).toContain('"quantity":3');

    const second = createCartStore();
    expect(second.total()).toBe(4500);
    second.remove('p1');
    expect(second.lines()).toEqual([]);
    second.add(sample);
    second.clear();
    expect(second.items()).toEqual([]);
  });

  it('sincroniza el carrito entre pestañas mediante el evento storage', () => {
    const first = createCartStore();
    const second = createCartStore();
    const listener = vi.fn();
    const off = second.onChange(listener);

    first.add(sample);
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'pbe-cart',
        newValue: localStorage.getItem('pbe-cart'),
      }),
    );

    expect(second.total()).toBe(1500);
    expect(listener).toHaveBeenCalledOnce();
    off();
  });

  it('notifica a los suscriptores y permite darse de baja', () => {
    const cart = createCartStore();
    const listener = vi.fn();
    const off = cart.onChange(listener);
    cart.add(sample);
    expect(listener).toHaveBeenCalledOnce();
    off();
    cart.add(sample);
    expect(listener).toHaveBeenCalledOnce();
  });

  it('el pago mock confirma importes válidos y rechaza importes vacíos', async () => {
    const payments = createMockPaymentProvider();
    expect((await payments.charge(1500, 'EUR')).ok).toBe(true);
    expect((await payments.charge(0, 'EUR')).ok).toBe(false);
  });

  it('el event-bus permite darse de baja', () => {
    const bus = new EventBus();
    const listener = vi.fn();
    const off = bus.on('checkout:completed', listener);
    off();
    bus.emit('checkout:completed', { total: 1, currency: 'EUR' });
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('section registry', () => {
  it('registra secciones y falla con duplicados o tipos no registrados', () => {
    const registry = new SectionRegistry();
    const renderer = () => document.createElement('section');
    registry.register('hero', renderer);
    expect(registry.has('hero')).toBe(true);
    expect(registry.render({ type: 'hero', props: {} }).tagName).toBe('SECTION');
    expect(() => registry.register('hero', renderer)).toThrow(/Ya existe/);
    expect(() => registry.render({ type: 'no-existe', props: {} })).toThrow(/no registrada/);
  });
});

describe('adaptador HTTP de catálogo', () => {
  it('valida la forma de los productos y descarta entradas malformadas', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => [sample, { id: 'roto' }, null],
    })) as unknown as typeof fetch;
    const provider = createHttpCatalogProvider('/data/catalog.json', fetchMock);

    expect(await provider.listProducts()).toEqual([sample]);
    expect(await provider.getProduct('p1')).toEqual(sample);
    expect(await provider.getProduct('inexistente')).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith('/data/catalog.json');
  });

  it('propaga errores HTTP y rejections de red', async () => {
    const failing = vi.fn(async () => ({ ok: false, status: 503 })) as unknown as typeof fetch;
    await expect(createHttpCatalogProvider('/api', failing).listProducts()).rejects.toThrow(/503/);
    const broken = vi.fn(async () => {
      throw new Error('sin red');
    }) as unknown as typeof fetch;
    await expect(createHttpCatalogProvider('/api', broken).listProducts()).rejects.toThrow(
      'sin red',
    );
  });

  it('el JSON de ejemplo del directorio público cumple el contrato', async () => {
    const { readFile } = await import('node:fs/promises');
    const raw = JSON.parse(await readFile('public/data/catalog.json', 'utf8')) as unknown;
    expect(Array.isArray(raw)).toBe(true);
    expect((raw as unknown[]).every(isProduct)).toBe(true);
  });
});
