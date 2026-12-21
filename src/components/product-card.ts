import { createButton } from './button';
import type { ProductCardOptions } from './types';

/**
 * Card de producto siguiendo Modern Web Guidance (`card`):
 * <article> como raíz, media → header → content → footer en orden de fuente,
 * sin wrappers innecesarios y con acciones nativas separadas.
 */
export function createProductCard(options: ProductCardOptions): HTMLElement {
  const card = document.createElement('article');
  card.className = 'product-card';

  const image = document.createElement('img');
  image.className = 'product-card__media';
  image.src = options.image;
  image.alt = options.imageAlt;
  image.width = 640;
  image.height = 480;
  image.loading = 'lazy';
  image.decoding = 'async';

  const heading = document.createElement('h3');
  heading.className = 'product-card__header';
  if (options.detailHref) {
    const link = document.createElement('a');
    link.className = 'product-card__link';
    link.href = options.detailHref;
    link.textContent = options.title;
    link.setAttribute('aria-label', options.detailLabel ?? options.title);
    heading.append(link);
  } else {
    heading.textContent = options.title;
  }

  const description = document.createElement('p');
  description.className = 'product-card__content';
  description.textContent = options.description;

  const footer = document.createElement('footer');
  footer.className = 'product-card__footer';
  const price = document.createElement('span');
  price.className = 'product-card__price';
  price.textContent = options.price;
  footer.append(price);

  if (options.actionLabel) {
    footer.append(
      createButton({
        label: options.actionLabel,
        variant: 'secondary',
        ...(options.onAdd ? { onClick: options.onAdd } : {}),
      }),
    );
  }

  card.append(image, heading, description, footer);
  return card;
}
