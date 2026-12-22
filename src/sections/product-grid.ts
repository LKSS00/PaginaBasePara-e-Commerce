import { createProductCard } from '../components/product-card';
import { formatPrice, localized } from '../core/i18n';
import type { CartStore } from '../core/contracts';
import { products } from '../content/products';
import { siteConfig } from '../site.config';

/**
 * Sección de catálogo de ejemplo: el carrito se inyecta desde la composición, de modo que
 * la sección no depende de `app/` ni de instancias globales.
 */
export function renderProductGrid(props: Record<string, unknown>, cart: CartStore): HTMLElement {
  const section = document.createElement('section');
  section.id = 'catalogo';
  section.setAttribute('aria-labelledby', 'catalogo-titulo');

  const headingWrapper = document.createElement('div');
  headingWrapper.className = 'section-heading';
  headingWrapper.dataset.reveal = 'true';
  const heading = document.createElement('h2');
  heading.id = 'catalogo-titulo';
  heading.textContent = document.documentElement.dataset.productsTitle ?? '';
  const description = document.createElement('p');
  description.textContent = document.documentElement.dataset.productsDescription ?? '';
  headingWrapper.append(heading, description);

  const grid = document.createElement('div');
  grid.className = 'product-grid';

  const locale = document.documentElement.lang || siteConfig.defaultLocale;
  const marketCode = document.documentElement.dataset.market ?? siteConfig.defaultMarket;
  const market =
    siteConfig.markets.find((item) => item.code === marketCode) ?? siteConfig.markets[0]!;
  const limit = typeof props.limit === 'number' ? props.limit : products.length;

  for (const product of products.slice(0, limit)) {
    const slot = document.createElement('div');
    slot.className = 'product-grid__item';
    slot.append(
      createProductCard({
        title: localized(product.title, locale),
        description: localized(product.description, locale),
        price: formatPrice(product.priceInMinorUnits, market),
        image: product.image,
        imageAlt: localized(product.imageAlt, locale),
        actionLabel: document.documentElement.dataset.productAdd ?? '',
        onAdd: () => cart.add(product),
      }),
    );
    grid.append(slot);
  }

  section.append(headingWrapper, grid);
  return section;
}
