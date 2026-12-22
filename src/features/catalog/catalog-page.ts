import { createProductCard } from '../../components/product-card';
import { catalogHref, productHref, type SortOption } from '../../app/router';
import { formatPrice, localized, type MessageKey } from '../../core/i18n';
import type { CatalogProvider, Market, Product } from '../../core/contracts';
import { filterProducts, paginateProducts } from './filter-products';
import { initReveal } from '../../core/reveal';

const CATEGORIES = ['accesorios', 'iluminacion', 'papeleria'] as const;

interface CatalogPageOptions {
  provider: CatalogProvider;
  query: string;
  sort: SortOption;
  categories?: string[];
  page?: number;
  locale: string;
  market: Market;
  t: (key: MessageKey) => string;
  onAdd: (product: Product) => void;
}

/**
 * Página de catálogo. Muestra un skeleton accesible mientras el proveedor resuelve,
 * aplica filtros por texto y categoría, orden, paginación y tarjetas con enlace al detalle.
 */
export function createCatalogPage(options: CatalogPageOptions): HTMLElement {
  const { provider, query, sort, locale, market, t, onAdd } = options;
  const categories = options.categories ?? [];
  const requestedPage = options.page ?? 1;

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
    location.hash = catalogHref(query, sortSelect.value as SortOption, categories);
  });
  toolbar.append(sortLabel, sortSelect);

  const filters = document.createElement('fieldset');
  filters.className = 'catalog-filters';
  const filtersLegend = document.createElement('legend');
  filtersLegend.textContent = t('catalog.filters.title');
  filters.append(filtersLegend);
  const checks: HTMLInputElement[] = [];
  for (const id of CATEGORIES) {
    const label = document.createElement('label');
    label.className = 'catalog-filter';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = id;
    input.checked = categories.includes(id);
    input.addEventListener('change', () => {
      const selected = checks.filter((check) => check.checked).map((check) => check.value);
      location.hash = catalogHref(query, sort, selected);
    });
    checks.push(input);
    label.append(input, document.createTextNode(t(`category.${id}` as MessageKey)));
    filters.append(label);
  }
  if (categories.length > 0) {
    const clear = document.createElement('a');
    clear.href = catalogHref(query, sort);
    clear.textContent = t('catalog.filters.clear');
    filters.append(clear);
  }

  const resultsHeading = document.createElement('h2');
  resultsHeading.className = 'visually-hidden';
  resultsHeading.textContent = t('section.products.title');

  const count = document.createElement('p');
  count.className = 'catalog-count';
  count.setAttribute('role', 'status');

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

  const pagination = document.createElement('nav');
  pagination.className = 'catalog-pagination';
  pagination.setAttribute('aria-label', t('catalog.pagination.label'));

  section.append(
    heading,
    description,
    toolbar,
    filters,
    resultsHeading,
    count,
    status,
    grid,
    pagination,
  );

  status.textContent = t('catalog.loading');

  void provider
    .listProducts()
    .then((products) => {
      const visible = filterProducts(products, query, sort, categories);
      const paged = paginateProducts(visible, requestedPage);
      grid.innerHTML = '';

      count.textContent = `${paged.total} ${t('catalog.results.suffix')}`;

      if (paged.items.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'catalog-empty';
        empty.setAttribute('role', 'status');
        empty.textContent = t('catalog.empty');
        grid.append(empty);
      } else {
        for (const product of paged.items) {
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

      pagination.innerHTML = '';
      if (paged.pages > 1) {
        const info = document.createElement('span');
        info.textContent = `${paged.page} ${t('catalog.page.of')} ${paged.pages}`;
        pagination.append(info);
        if (paged.page > 1) {
          const previous = document.createElement('a');
          previous.href = catalogHref(query, sort, categories, paged.page - 1);
          previous.rel = 'prev';
          previous.textContent = t('catalog.page.previous');
          pagination.append(previous);
        }
        if (paged.page < paged.pages) {
          const next = document.createElement('a');
          next.href = catalogHref(query, sort, categories, paged.page + 1);
          next.rel = 'next';
          next.textContent = t('catalog.page.next');
          pagination.append(next);
        }
      }

      grid.removeAttribute('aria-busy');
      grid.removeAttribute('aria-hidden');
      grid.inert = false;
      status.textContent = '';
      initReveal(section);
    })
    .catch(() => {
      grid.innerHTML = '';
      grid.removeAttribute('aria-busy');
      grid.removeAttribute('aria-hidden');
      grid.inert = false;
      status.textContent = '';
      const error = document.createElement('p');
      error.className = 'catalog-empty';
      error.setAttribute('role', 'alert');
      error.textContent = t('catalog.error');
      grid.append(error);
    });

  return section;
}
