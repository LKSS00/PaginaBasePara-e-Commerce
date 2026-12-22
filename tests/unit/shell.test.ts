import { describe, expect, it, vi } from 'vitest';
import { catalogHref, parseRoute, productHref } from '../../src/app/router';
import { createBreadcrumbs } from '../../src/components/breadcrumbs';
import { createSearchForm } from '../../src/components/search-form';
import { renderPage } from '../../src/app/render-page';
import { siteConfig } from '../../src/site.config';
import { expectNoA11yViolations } from '../setup';

describe('router', () => {
  it('interpreta las rutas conocidas y aplica valores por defecto', () => {
    expect(parseRoute('')).toEqual({ name: 'home' });
    expect(parseRoute('#/catalogo?q=mochila&sort=price-asc')).toEqual({
      name: 'catalog',
      query: 'mochila',
      sort: 'price-asc',
      categories: [],
      page: 1,
    });
    expect(parseRoute('#/catalogo?cat=accesorios,papeleria&page=2')).toEqual({
      name: 'catalog',
      query: '',
      sort: 'featured',
      categories: ['accesorios', 'papeleria'],
      page: 2,
    });
    expect(parseRoute('#/producto/mochila-urbana')).toEqual({
      name: 'product',
      id: 'mochila-urbana',
    });
    expect(parseRoute('#/checkout')).toEqual({ name: 'checkout' });
    expect(parseRoute('#/desconocido')).toEqual({ name: 'home' });
  });

  it('construye enlaces con parámetros codificados', () => {
    expect(catalogHref('mochila azul', 'price-desc')).toBe(
      '#/catalogo?q=mochila+azul&sort=price-desc',
    );
    expect(catalogHref('', 'featured', ['papeleria', 'accesorios'], 2)).toBe(
      '#/catalogo?cat=accesorios%2Cpapeleria&page=2',
    );
    expect(productHref('lampara/a5')).toBe('#/producto/lampara%2Fa5');
  });
});

describe('breadcrumbs', () => {
  it('marca la página actual y usa una lista ordenada', async () => {
    const nav = createBreadcrumbs({
      route: { name: 'product', id: 'p1' },
      homeLabel: 'Inicio',
      catalogLabel: 'Catálogo',
      productLabel: 'Detalle',
      checkoutLabel: 'Pago',
    });
    document.body.append(nav);
    expect(nav.querySelector('ol')).not.toBeNull();
    expect(nav.querySelectorAll('li')).toHaveLength(3);
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe('Detalle');
    await expectNoA11yViolations(nav);
  });
});

describe('search form', () => {
  it('navega al catálogo con el término introducido', () => {
    const form = createSearchForm({ label: 'Buscar', placeholder: 'Buscar…', submitLabel: 'Ir' });
    document.body.append(form);
    const input = form.querySelector('input')!;
    input.value = 'mochila';
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(location.hash).toBe('#/catalogo?q=mochila');
  });
});

describe('renderPage con rutas', () => {
  it('renderiza breadcrumbs y el placeholder de checkout', async () => {
    const root = document.createElement('div');
    document.body.append(root);
    renderPage(root, siteConfig, { name: 'checkout' });
    expect(root.querySelector('.breadcrumbs [aria-current="page"]')?.textContent).toBe(
      'Finalizar compra',
    );
    expect(root.querySelector('.site-header nav a[aria-current="page"]')?.textContent).toBe(
      'Finalizar compra',
    );
    expect(root.querySelector('main h1')?.textContent).toBe('Finalizar compra');
    expect(root.querySelector('form[role="search"]')).not.toBeNull();
    await expectNoA11yViolations(root);
  });

  it('conecta la ruta de producto con la ficha correspondiente', async () => {
    const root = document.createElement('div');
    document.body.append(root);
    renderPage(root, siteConfig, { name: 'product', id: 'mochila-urbana' });
    await vi.waitFor(() => {
      expect(root.querySelector('.product-page h1')?.textContent).toBe('Mochila urbana');
    });
    expect(root.querySelector('.breadcrumbs [aria-current="page"]')?.textContent).toBe(
      'Mochila urbana',
    );
  });

  it('permite seleccionar mercado y reformatea los precios', () => {
    const root = document.createElement('div');
    document.body.append(root);
    localStorage.removeItem('pbe-market');
    delete document.documentElement.dataset.market;
    renderPage(root, siteConfig, { name: 'home' });

    const before = root.querySelector('.product-card__price')?.textContent ?? '';
    const select = Array.from(root.querySelectorAll('select')).find(
      (item) => item.getAttribute('aria-label') === 'Mercado / Market',
    )!;
    select.value = 'mx-MX';
    select.dispatchEvent(new Event('change'));

    expect(document.documentElement.dataset.market).toBe('mx-MX');
    expect(localStorage.getItem('pbe-market')).toBe('mx-MX');
    const after = root.querySelector('.product-card__price')?.textContent ?? '';
    expect(after).not.toBe(before);
    expect(after).toContain('$');
  });

  it('persiste el tema al alternarlo', () => {
    const root = document.createElement('div');
    document.body.append(root);
    localStorage.removeItem('pbe-theme');
    delete document.documentElement.dataset.theme;
    renderPage(root, siteConfig, { name: 'home' });
    const toggle = Array.from(root.querySelectorAll('button')).find(
      (button) => button.textContent === 'Cambiar tema',
    )!;
    toggle.click();
    expect(localStorage.getItem('pbe-theme')).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
