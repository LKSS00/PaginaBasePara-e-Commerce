import { createButton } from '../../components/button';
import { formatPrice, localized, type MessageKey } from '../../core/i18n';
import type { CartStore, Market } from '../../core/contracts';

interface CartUIOptions {
  cart: CartStore;
  market: Market;
  locale: string;
  t: (key: MessageKey) => string;
}

let unsubscribeChanges: (() => void) | undefined;

export interface CartUI {
  button: HTMLButtonElement;
  dialog: HTMLDialogElement;
}

/** Carrito modal nativo con líneas, cantidades y acceso al checkout (I5). */
export function createCartUI(options: CartUIOptions): CartUI {
  const { cart, market, locale, t } = options;

  const button = createButton({
    label: t('cart.open'),
    variant: 'secondary',
    onClick: () => {
      render();
      dialog.showModal();
    },
  });

  const dialog = document.createElement('dialog');
  dialog.className = 'cart-dialog';
  dialog.setAttribute('aria-label', t('cart.title'));

  const heading = document.createElement('h2');
  heading.textContent = t('cart.title');
  const close = createButton({
    label: t('cart.close'),
    variant: 'secondary',
    onClick: () => dialog.close(),
  });
  const header = document.createElement('header');
  header.className = 'cart-dialog__header';
  header.append(heading, close);

  const body = document.createElement('div');
  body.className = 'cart-dialog__body';

  const footer = document.createElement('footer');
  footer.className = 'cart-dialog__footer';
  const totalLabel = document.createElement('strong');
  const checkoutButton = createButton({
    label: t('cart.checkout'),
    onClick: () => {
      dialog.close();
      location.hash = '#/checkout';
    },
  });
  footer.append(totalLabel, checkoutButton);

  dialog.append(header, body, footer);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  let lastCount = cart.items().length;

  function updateButton(bump = false): void {
    const count = cart.items().length;
    button.textContent = `${t('cart.open')}${count ? ` (${count})` : ''}`;
    if (bump && count !== lastCount) {
      button.classList.remove('is-bumped');
      // Reinicia la animación de feedback cuando el contador cambia.
      void button.offsetWidth;
      button.classList.add('is-bumped');
    }
    lastCount = count;
  }

  function render(): void {
    body.innerHTML = '';
    const lines = cart.lines();

    if (lines.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = t('cart.empty');
      body.append(empty);
      checkoutButton.disabled = true;
    } else {
      checkoutButton.disabled = false;
      const list = document.createElement('ul');
      list.className = 'cart-lines';
      for (const line of lines) {
        const item = document.createElement('li');
        const title = document.createElement('strong');
        title.textContent = localized(line.product.title, locale);
        const price = document.createElement('span');
        price.textContent = formatPrice(line.product.priceInMinorUnits * line.quantity, market);

        const controls = document.createElement('div');
        controls.className = 'cart-line__controls';
        const decrease = createButton({
          label: '−',
          variant: 'secondary',
          onClick: () => cart.setQuantity(line.product.id, line.quantity - 1),
        });
        decrease.setAttribute('aria-label', `${t('cart.remove')}: ${title.textContent}`);
        const quantity = document.createElement('output');
        quantity.textContent = String(line.quantity);
        quantity.setAttribute('aria-label', t('cart.quantity'));
        const increase = createButton({
          label: '+',
          variant: 'secondary',
          onClick: () => cart.setQuantity(line.product.id, line.quantity + 1),
        });
        increase.setAttribute('aria-label', `${t('cart.add')}: ${title.textContent}`);
        const remove = createButton({
          label: t('cart.remove'),
          variant: 'secondary',
          onClick: () => cart.remove(line.product.id),
        });
        controls.append(decrease, quantity, increase, remove);
        item.append(title, price, controls);
        list.append(item);
      }
      body.append(list);
    }

    totalLabel.textContent = `${t('cart.total')}: ${formatPrice(cart.total(), market)}`;
    updateButton(false);
  }

  unsubscribeChanges?.();
  unsubscribeChanges = cart.onChange(() => {
    updateButton(true);
    if (dialog.open) render();
  });

  render();
  return { button, dialog };
}
