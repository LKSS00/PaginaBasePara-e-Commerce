import { createButton } from '../../components/button';
import { createProductCard } from '../../components/product-card';
import { catalogHref } from '../../app/router';
import { formatPrice, localized, type MessageKey } from '../../core/i18n';
import type { CatalogProvider, Market, Product } from '../../core/contracts';
import { initReveal } from '../../core/reveal';

interface ProductPageOptions {
  provider: CatalogProvider;
  id: string;
  locale: string;
  market: Market;
  t: (key: MessageKey) => string;
  onAdd: (product: Product) => void;
}

/** Ficha de producto: galería, descripción, CTA y relacionados (I4). */
export function createProductPage(options: ProductPageOptions): HTMLElement {
  const { provider, id, locale, market, t, onAdd } = options;
  const section = document.createElement('section');
  section.className = 'product-page';

  const loading = document.createElement('p');
  loading.setAttribute('role', 'status');
  loading.textContent = t('catalog.loading');
  section.append(loading);

  void provider.getProduct(id).then((product) => {
    loading.remove();
    if (!product) {
      const heading = document.createElement('h1');
      heading.textContent = t('product.not-found');
      const back = document.createElement('a');
      back.href = catalogHref();
      back.textContent = t('product.back');
      section.append(heading, back);
      return;
    }

    const title = localized(product.title, locale);
    const breadcrumbLabel = section.parentElement?.querySelector<HTMLElement>(
      '.breadcrumbs [aria-current="page"]',
    );
    if (breadcrumbLabel) breadcrumbLabel.textContent = title;

    const heading = document.createElement('h1');
    heading.textContent = title;

    const dialog = document.createElement('dialog');
    dialog.className = 'product-dialog';
    dialog.setAttribute('aria-label', title);
    const dialogImage = document.createElement('img');
    dialogImage.src = product.image;
    dialogImage.alt = localized(product.imageAlt, locale);
    dialogImage.width = 1280;
    dialogImage.height = 960;
    const close = createButton({
      label: t('dialog.close'),
      variant: 'secondary',
      onClick: () => dialog.close(),
    });
    dialog.append(dialogImage, close);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    const gallery = document.createElement('div');
    gallery.className = 'product-gallery';
    const mainImage = document.createElement('img');
    mainImage.className = 'product-gallery__main';
    mainImage.src = product.image;
    mainImage.alt = localized(product.imageAlt, locale);
    mainImage.width = 640;
    mainImage.height = 480;
    const zoom = createButton({
      label: `${t('product.view')}: ${title}`,
      variant: 'secondary',
      onClick: () => dialog.showModal(),
    });
    gallery.append(mainImage, zoom);

    const details = document.createElement('div');
    details.className = 'product-details';
    const price = document.createElement('p');
    price.className = 'product-details__price';
    price.textContent = formatPrice(product.priceInMinorUnits, market);
    const descriptionHeading = document.createElement('h2');
    descriptionHeading.textContent = t('product.description');
    const description = document.createElement('p');
    description.textContent = localized(product.description, locale);
    const add = createButton({
      label: t('product.add'),
      onClick: () => onAdd(product),
    });
    details.append(price, descriptionHeading, description, add);

    const layout = document.createElement('div');
    layout.className = 'product-layout';
    layout.append(gallery, details, dialog);
    heading.dataset.reveal = 'true';
    gallery.dataset.reveal = 'true';
    details.dataset.reveal = 'true';
    section.append(heading, layout);

    void provider.listProducts().then((all) => {
      const related = all.filter((item) => item.id !== product.id).slice(0, 2);
      if (related.length === 0) return;
      const relatedHeading = document.createElement('h2');
      relatedHeading.textContent = t('product.related');
      const grid = document.createElement('div');
      grid.className = 'product-grid';
      for (const item of related) {
        const slot = document.createElement('div');
        slot.className = 'product-grid__item';
        slot.append(
          createProductCard({
            title: localized(item.title, locale),
            description: localized(item.description, locale),
            price: formatPrice(item.priceInMinorUnits, market),
            image: item.image,
            imageAlt: localized(item.imageAlt, locale),
            actionLabel: '',
          }),
        );
        grid.append(slot);
      }
      const wrapper = document.createElement('section');
      wrapper.className = 'product-related';
      wrapper.dataset.reveal = 'true';
      wrapper.append(relatedHeading, grid);
      section.append(wrapper);
      initReveal(section);
    });
  });

  return section;
}
