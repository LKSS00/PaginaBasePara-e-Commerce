import { createButton } from '../components/button';
import { resolveMarket, validateConfig } from '../core/config';
import { createTranslator } from '../core/i18n';
import { SectionRegistry } from '../core/registry';
import { renderHero } from '../sections/hero';
import { renderProductGrid } from '../sections/product-grid';
import { siteConfig } from '../site.config';
import type { SiteConfig } from '../core/contracts';

/** Composición de la página: el núcleo no cambia al añadir secciones. */
export function renderPage(root: HTMLElement, config: SiteConfig = siteConfig): void {
  const safeConfig = validateConfig(config);
  const t = createTranslator(safeConfig.defaultLocale);
  const market = resolveMarket(safeConfig, null);

  document.documentElement.lang = safeConfig.defaultLocale;
  document.documentElement.dir =
    safeConfig.locales.find((l) => l.code === safeConfig.defaultLocale)?.dir ?? 'ltr';
  document.documentElement.dataset.market = market.code;
  document.documentElement.dataset.heroTitle = t('hero.title');
  document.documentElement.dataset.heroDescription = t('hero.description');
  document.documentElement.dataset.heroAction = t('hero.action');
  document.documentElement.dataset.productsTitle = t('section.products.title');
  document.documentElement.dataset.productsDescription = t('section.products.description');
  document.documentElement.dataset.productAdd = t('product.add');

  const registry = new SectionRegistry();
  registry.register('hero', renderHero);
  registry.register('product-grid', renderProductGrid);

  root.innerHTML = '';

  const skipLink = document.createElement('a');
  skipLink.className = 'skip-link';
  skipLink.href = '#contenido';
  skipLink.textContent = t('nav.home');

  const header = document.createElement('header');
  header.className = 'site-header';
  const headerInner = document.createElement('div');
  headerInner.className = 'site-header__inner';
  const brand = document.createElement('strong');
  brand.textContent = safeConfig.name;
  const tagline = document.createElement('span');
  tagline.className = 'visually-hidden';
  tagline.textContent = t('brand.tagline');

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', t('nav.catalog'));
  const navList = document.createElement('ul');
  const navItem = document.createElement('li');
  const navLink = document.createElement('a');
  navLink.href = '#catalogo';
  navLink.textContent = t('nav.catalog');
  navItem.append(navLink);
  navList.append(navItem);
  nav.append(navList);

  const controls = document.createElement('div');
  controls.className = 'site-header__controls';
  const themeToggle = createButton({
    label: t('nav.theme'),
    variant: 'secondary',
    onClick: () => {
      const current = document.documentElement.dataset.theme;
      document.documentElement.dataset.theme = current === 'dark' ? 'light' : 'dark';
    },
  });

  const localeSelect = document.createElement('select');
  localeSelect.setAttribute('aria-label', 'Idioma / Language');
  for (const locale of safeConfig.locales) {
    const option = document.createElement('option');
    option.value = locale.code;
    option.textContent = locale.label;
    option.selected = locale.code === safeConfig.defaultLocale;
    localeSelect.append(option);
  }
  localeSelect.addEventListener('change', () => {
    renderPage(root, { ...safeConfig, defaultLocale: localeSelect.value });
  });

  controls.append(themeToggle, localeSelect);
  headerInner.append(brand, tagline, nav, controls);
  header.append(headerInner);

  const main = document.createElement('main');
  main.id = 'contenido';
  main.className = 'site-main page-main';
  for (const section of safeConfig.sections) {
    main.append(registry.render(section));
  }

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  const footerInner = document.createElement('div');
  footerInner.className = 'site-footer__inner';
  footerInner.textContent = '© 2026 · PaginaBasePara-e-Commerce';
  footer.append(footerInner);

  root.append(skipLink, header, main, footer);
}
