import { describe, expect, it, vi } from 'vitest';
import { createCartStore } from './cart';
import { createMockCatalogProvider } from './catalog';
import { resolveMarket, validateConfig } from './config';
import { domainEvents, EventBus } from './event-bus';
import { createTranslator, formatPrice, localized } from './i18n';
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

  it('el carrito suma y emite eventos de dominio', () => {
    const spy = vi.fn();
    const unsubscribe = domainEvents.on('cart:item-added', spy);
    const cart = createCartStore();
    cart.add(sample);
    cart.add(sample);
    expect(cart.items()).toHaveLength(2);
    expect(cart.total()).toBe(3000);
    expect(spy).toHaveBeenCalledTimes(2);
    unsubscribe();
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
