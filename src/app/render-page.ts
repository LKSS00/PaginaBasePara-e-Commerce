import { createBreadcrumbs } from '../components/breadcrumbs';
import { createButton } from '../components/button';
import { createSearchForm } from '../components/search-form';
import { resolveMarket, validateConfig } from '../core/config';
import { createTranslator, type MessageKey } from '../core/i18n';
import { SectionRegistry } from '../core/registry';
import { renderHero } from '../sections/hero';
import { renderProductGrid } from '../sections/product-grid';
import { siteConfig } from '../site.config';
import type { SiteConfig } from '../core/contracts';
import { parseRoute, type Route } from './router';
import { createCatalogPage } from '../features/catalog/catalog-page';
import { createProductPage } from '../features/product/product-page';
import { createCartUI } from '../features/cart/cart-drawer';
import { createCheckoutPage } from '../features/checkout/checkout-page';
import { cart, catalogProvider, paymentProvider } from './services';
import { readMarket, readTheme, saveMarket, toggleThemeAnimated } from './preferences';
import { initReveal } from '../core/reveal';

function createPlaceholder(route: Route, t: (key: MessageKey) => string): HTMLElement {
  const section = document.createElement('section');
  const heading = document.createElement('h1');
  heading.textContent = route.name === 'catalog' ? t('catalog.title') : t('checkout.title');
  const description = document.createElement('p');
  description.textContent =
    route.name === 'catalog' ? t('catalog.description') : t('checkout.description');
  section.append(heading, description);
  return section;
}

/** Composición de la página: el núcleo no cambia al añadir secciones o rutas. */
export function renderPage(
  root: HTMLElement,
  config: SiteConfig = siteConfig,
  route: Route = parseRoute(location.hash),
): void {
  const safeConfig = validateConfig(config);
  const t = createTranslator(safeConfig.defaultLocale);
  const market = resolveMarket(safeConfig, readMarket());

  const storedTheme = readTheme();
  if (storedTheme) document.documentElement.dataset.theme = storedTheme;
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
  registry.register('product-grid', (props) => renderProductGrid(props, cart));

  root.innerHTML = '';

  const skipLink = document.createElement('a');
  skipLink.className = 'skip-link';
  skipLink.href = '#contenido';
  skipLink.textContent = 'Saltar al contenido';
  skipLink.addEventListener('click', (event) => {
    event.preventDefault();
    const main = root.querySelector<HTMLElement>('#contenido');
    main?.focus();
    main?.scrollIntoView({ block: 'start' });
  });

  const header = document.createElement('header');
  header.className = 'site-header';
  const headerInner = document.createElement('div');
  headerInner.className = 'site-header__inner';
  const brand = document.createElement('a');
  brand.className = 'site-brand';
  brand.href = '#/';
  brand.textContent = safeConfig.name;
  const tagline = document.createElement('span');
  tagline.className = 'visually-hidden';
  tagline.textContent = t('brand.tagline');

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', t('nav.catalog'));
  const navList = document.createElement('ul');
  const navLinks: Array<[string, string, Route['name']]> = [
    ['#/', t('nav.home'), 'home'],
    ['#/catalogo', t('nav.catalog'), 'catalog'],
    ['#/checkout', t('nav.checkout'), 'checkout'],
  ];
  for (const [href, label, name] of navLinks) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    const isCurrent = route.name === name || (name === 'catalog' && route.name === 'product');
    if (isCurrent) link.setAttribute('aria-current', 'page');
    item.append(link);
    navList.append(item);
  }
  nav.append(navList);

  const controls = document.createElement('div');
  controls.className = 'site-header__controls';
  const search = createSearchForm({
    label: t('nav.search.label'),
    placeholder: t('nav.search.placeholder'),
    submitLabel: t('nav.search.button'),
    ...(route.name === 'catalog' ? { value: route.query } : {}),
  });
  const themeToggle = createButton({
    label: t('nav.theme'),
    variant: 'secondary',
    onClick: toggleThemeAnimated,
  });

  const cartUI = createCartUI({ cart, market, locale: safeConfig.defaultLocale, t });
  const cartButton = cartUI.button;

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
    renderPage(root, { ...safeConfig, defaultLocale: localeSelect.value }, route);
  });

  const marketSelect = document.createElement('select');
  marketSelect.setAttribute('aria-label', 'Mercado / Market');
  for (const item of safeConfig.markets) {
    const option = document.createElement('option');
    option.value = item.code;
    option.textContent = `${item.code} · ${item.currency}`;
    option.selected = item.code === market.code;
    marketSelect.append(option);
  }
  marketSelect.addEventListener('change', () => {
    saveMarket(marketSelect.value);
    renderPage(root, safeConfig, route);
  });

  controls.append(search, cartButton, themeToggle, localeSelect, marketSelect);
  headerInner.append(brand, tagline, nav, controls);
  header.append(headerInner);

  const main = document.createElement('main');
  main.id = 'contenido';
  main.className = 'site-main page-main';
  main.tabIndex = -1;
  main.append(
    createBreadcrumbs({
      route,
      homeLabel: t('breadcrumb.home'),
      catalogLabel: t('breadcrumb.catalog'),
      productLabel: t('product.detail'),
      checkoutLabel: t('breadcrumb.checkout'),
    }),
  );

  if (route.name === 'home') {
    for (const section of safeConfig.sections) main.append(registry.render(section));
  } else if (route.name === 'catalog') {
    main.append(
      createCatalogPage({
        provider: catalogProvider,
        query: route.query,
        sort: route.sort,
        categories: route.categories,
        page: route.page,
        locale: safeConfig.defaultLocale,
        market,
        t,
        onAdd: (product) => cart.add(product),
      }),
    );
  } else if (route.name === 'product') {
    main.append(
      createProductPage({
        provider: catalogProvider,
        id: route.id,
        locale: safeConfig.defaultLocale,
        market,
        t,
        onAdd: (product) => cart.add(product),
      }),
    );
  } else if (route.name === 'checkout') {
    main.append(
      createCheckoutPage({
        cart,
        payments: paymentProvider,
        market,
        locale: safeConfig.defaultLocale,
        t,
      }),
    );
  } else {
    main.append(createPlaceholder(route, t));
  }

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  const footerInner = document.createElement('div');
  footerInner.className = 'site-footer__inner';
  footerInner.textContent = t('footer.rights');
  footer.append(footerInner);

  root.append(skipLink, header, main, footer, cartUI.dialog);
  document.title = `${safeConfig.name} · ${route.name === 'home' ? t('nav.home') : t(`nav.${route.name === 'product' ? 'catalog' : route.name}`)}`;

  initReveal(root);
}
