import { createProductCard } from '../../components/product-card';
import { catalogHref, productHref, type SortOption } from '../../app/router';
import { formatPrice, localized, type MessageKey } from '../../core/i18n';
import type { CatalogProvider, Market, Product } from '../../core/contracts';
import { filterProducts } from './filter-products';
import { initReveal } from '../../core/reveal';

interface CatalogPageOptions {
  provider: CatalogProvider;
  query: string;
  sort: SortOption;
  locale: string;
  market: Market;
  t: (key: MessageKey) => string;
  onAdd: (product: Product) => void;
}

/**
 * Página de catálogo. Muestra un skeleton accesible mientras el proveedor resuelve,
 * aplica filtros por query y orden, y renderiza tarjetas con enlace al detalle.
 */
export function createCatalogPage(options: CatalogPageOptions): HTMLElement {
  const { provider, query, sort, locale, market, t, onAdd } = options;

  const section = document.createElement('section');
  const heading = document.createElement('h1');
  heading.dataset.reveal = 'true';
  heading.textContent = query ? `${t('catalog.search.results')} «${query}»` : t('catalog.title');

  const description = document.createElement('p');
  description.textContent = t('catalog.description');

  const toolbar = document.createElement('div');
  toolbar.className = 'catalog-toolbar';
  toolbar.dataset.reveal = 'true';
  const sortLabel = document.createElement('label');
  sortLabel.htmlFor = 'catalog-sort';
  sortLabel.textContent = t('catalog.sort.label');
  const sortSelect = document.createElement('select');
  sortSelect.id = 'catalog-sort';
  for (const value of ['featured', 'price-asc', 'price-desc'] as const) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = t(`catalog.sort.${value}`);
    option.selected = value === sort;
    sortSelect.append(option);
  }
  sortSelect.addEventListener('change', () => {
    location.hash = catalogHref(query, sortSelect.value as SortOption);
  });
  toolbar.append(sortLabel, sortSelect);

  const status = document.createElement('p');
  status.className = 'loading-status visually-hidden';
  status.setAttribute('role', 'status');

  const grid = document.createElement('div');
  grid.className = 'product-grid skeleton';
  grid.setAttribute('aria-busy', 'true');
  grid.setAttribute('aria-hidden', 'true');
  grid.inert = true;
  for (let index = 0; index < 3; index += 1) {
    const slot = document.createElement('div');
    slot.className = 'product-grid__item';
    slot.append(
      createProductCard({
        title: '',
        description: '',
        price: '',
        image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E",
        imageAlt: '',
        actionLabel: '',
      }),
    );
    grid.append(slot);
  }

  section.append(heading, description, toolbar, status, grid);

  status.textContent = t('catalog.loading');

  void provider.listProducts().then((products) => {
    const visible = filterProducts(products, query, sort);
    grid.innerHTML = '';

    if (visible.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'catalog-empty';
      empty.setAttribute('role', 'status');
      empty.textContent = t('catalog.empty');
      grid.append(empty);
    } else {
      for (const product of visible) {
        const slot = document.createElement('div');
        slot.className = 'product-grid__item';
        slot.append(
          createProductCard({
            title: localized(product.title, locale),
            description: localized(product.description, locale),
            price: formatPrice(product.priceInMinorUnits, market),
            image: product.image,
            imageAlt: localized(product.imageAlt, locale),
            actionLabel: t('product.add'),
            detailHref: productHref(product.id),
            detailLabel: `${t('product.view')}: ${localized(product.title, locale)}`,
            onAdd: () => onAdd(product),
          }),
        );
        grid.append(slot);
      }
    }

    grid.removeAttribute('aria-busy');
    grid.removeAttribute('aria-hidden');
    grid.inert = false;
    status.textContent = '';
    initReveal(section);
  });

  return section;
}
