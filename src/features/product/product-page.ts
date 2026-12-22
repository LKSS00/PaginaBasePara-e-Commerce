import { createButton } from '../../components/button';
import { createProductCard } from '../../components/product-card';
import { catalogHref } from '../../app/router';
import { formatPrice, localized, type MessageKey } from '../../core/i18n';
import type { CatalogProvider, Market, Product, ProductImage } from '../../core/contracts';
import { initReveal } from '../../core/reveal';

interface ProductPageOptions {
  provider: CatalogProvider;
  id: string;
  locale: string;
  market: Market;
  t: (key: MessageKey) => string;
  onAdd: (product: Product) => void;
}

/** Ficha de producto: galería múltiple, variantes con SKU, CTA y relacionados (I10). */
export function createProductPage(options: ProductPageOptions): HTMLElement {
  const { provider, id, locale, market, t, onAdd } = options;
  const section = document.createElement('section');
  section.className = 'product-page';

  const loading = document.createElement('p');
  loading.setAttribute('role', 'status');
  loading.textContent = t('catalog.loading');
  section.append(loading);

  void provider
    .getProduct(id)
    .then((product) => {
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

      const views: ProductImage[] = [
        { src: product.image, alt: product.imageAlt },
        ...(product.images ?? []),
      ];
      const dialog = document.createElement('dialog');
      dialog.className = 'product-dialog';
      dialog.setAttribute('aria-label', title);
      const dialogImage = document.createElement('img');
      dialogImage.src = views[0]!.src;
      dialogImage.alt = localized(views[0]!.alt, locale);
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
      mainImage.src = views[0]!.src;
      mainImage.alt = localized(views[0]!.alt, locale);
      mainImage.width = 640;
      mainImage.height = 480;
      const zoom = createButton({
        label: `${t('product.view')}: ${title}`,
        variant: 'secondary',
        onClick: () => dialog.showModal(),
      });
      const thumbs = document.createElement('div');
      thumbs.className = 'product-gallery__thumbs';
      thumbs.setAttribute('role', 'group');
      thumbs.setAttribute('aria-label', t('product.gallery.label'));
      const thumbButtons: HTMLButtonElement[] = [];

      function selectView(index: number): void {
        const view = views[index];
        if (!view) return;
        mainImage.src = view.src;
        mainImage.alt = localized(view.alt, locale);
        dialogImage.src = view.src;
        dialogImage.alt = localized(view.alt, locale);
        thumbButtons.forEach((button, position) => {
          button.setAttribute('aria-pressed', String(position === index));
        });
      }

      views.forEach((view, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'product-gallery__thumb';
        button.setAttribute('aria-label', localized(view.alt, locale));
        button.setAttribute('aria-pressed', String(index === 0));
        const image = document.createElement('img');
        image.src = view.src;
        image.alt = '';
        image.width = 96;
        image.height = 72;
        button.append(image);
        button.addEventListener('click', () => selectView(index));
        thumbButtons.push(button);
        thumbs.append(button);
      });
      gallery.append(mainImage, thumbs, zoom);

      const variants = product.variants ?? [];
      let selectedVariant = variants[0];
      const details = document.createElement('div');
      details.className = 'product-details';
      const price = document.createElement('p');
      price.className = 'product-details__price';
      price.textContent = formatPrice(
        selectedVariant?.priceInMinorUnits ?? product.priceInMinorUnits,
        market,
      );

      const sku = document.createElement('p');
      sku.className = 'product-details__sku';
      const skuValue = document.createElement('span');

      function updateSku(): void {
        if (!selectedVariant) {
          sku.hidden = true;
          return;
        }
        sku.hidden = false;
        sku.textContent = `${t('product.sku')}: `;
        skuValue.textContent = selectedVariant.sku;
        sku.append(skuValue);
      }

      if (variants.length > 0) {
        const variantLabel = document.createElement('label');
        variantLabel.htmlFor = 'product-variant';
        variantLabel.textContent = t('product.variant.label');
        const select = document.createElement('select');
        select.id = 'product-variant';
        for (const variant of variants) {
          const option = document.createElement('option');
          option.value = variant.id;
          const suffix =
            variant.available === false ? ` (${t('product.variant.unavailable')})` : '';
          option.textContent = `${localized(variant.label, locale)}${suffix}`;
          option.disabled = variant.available === false;
          option.selected = variant === selectedVariant;
          select.append(option);
        }
        select.addEventListener('change', () => {
          selectedVariant = variants.find((variant) => variant.id === select.value);
          price.textContent = formatPrice(
            selectedVariant?.priceInMinorUnits ?? product.priceInMinorUnits,
            market,
          );
          updateSku();
        });
        details.append(variantLabel, select);
      }
      updateSku();

      const descriptionHeading = document.createElement('h2');
      descriptionHeading.textContent = t('product.description');
      const description = document.createElement('p');
      description.textContent = localized(product.description, locale);
      const add = createButton({
        label: t('product.add'),
        onClick: () => {
          if (!selectedVariant) {
            onAdd(product);
            return;
          }
          const variant = selectedVariant;
          onAdd({
            ...product,
            priceInMinorUnits: variant.priceInMinorUnits ?? product.priceInMinorUnits,
            title: Object.fromEntries(
              Object.entries(product.title).map(([lang, text]) => [
                lang,
                `${text} · ${localized(variant.label, lang)}`,
              ]),
            ),
          });
        },
      });
      details.append(price, sku, descriptionHeading, description, add);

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
    })
    .catch(() => {
      loading.remove();
      const error = document.createElement('p');
      error.setAttribute('role', 'alert');
      error.textContent = t('product.error');
      section.append(error);
    });

  return section;
}
