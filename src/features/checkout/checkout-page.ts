import { createButton } from '../../components/button';
import { formatPrice, localized, type MessageKey } from '../../core/i18n';
import { domainEvents } from '../../core/event-bus';
import type { CartStore, Market, PaymentProvider } from '../../core/contracts';

interface CheckoutPageOptions {
  cart: CartStore;
  payments: PaymentProvider;
  market: Market;
  locale: string;
  t: (key: MessageKey) => string;
}

interface FieldOptions {
  id: string;
  label: string;
  type: string;
  autocomplete: string;
  required?: boolean;
  hint?: string;
  pattern?: string;
  inputmode?: string;
  errorKey?: MessageKey;
}

function createField(options: FieldOptions, t: (key: MessageKey) => string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'field';
  const label = document.createElement('label');
  label.htmlFor = options.id;
  label.textContent = options.label;

  const input = document.createElement('input');
  input.id = options.id;
  input.name = options.id;
  input.type = options.type;
  input.setAttribute('autocomplete', options.autocomplete);
  if (options.required) input.required = true;
  if (options.hint) {
    const hintId = `${options.id}-hint`;
    input.setAttribute('aria-describedby', hintId);
    const hint = document.createElement('small');
    hint.id = hintId;
    hint.textContent = options.hint;
    wrapper.append(label, hint, input);
  } else {
    wrapper.append(label, input);
  }
  if (options.pattern) input.pattern = options.pattern;
  if (options.inputmode) input.inputMode = options.inputmode;

  const error = document.createElement('small');
  error.className = 'field-error';
  error.textContent = t(
    options.errorKey ??
      (options.type === 'email' ? 'checkout.error.email' : 'checkout.error.required'),
  );
  wrapper.append(error);
  return wrapper;
}

/** Checkout mock: formulario nativo con autofill, validación y confirmación (I5). */
export function createCheckoutPage(options: CheckoutPageOptions): HTMLElement {
  const { cart, payments, market, locale, t } = options;
  const section = document.createElement('section');
  section.className = 'checkout-page';

  const heading = document.createElement('h1');
  heading.textContent = t('checkout.title');
  heading.dataset.reveal = 'true';
  const description = document.createElement('p');
  description.textContent = t('checkout.description');
  section.append(heading, description);

  const summary = document.createElement('aside');
  summary.className = 'checkout-summary';
  const summaryHeading = document.createElement('h2');
  summaryHeading.textContent = t('checkout.summary');
  const list = document.createElement('ul');
  for (const line of cart.lines()) {
    const item = document.createElement('li');
    item.textContent = `${localized(line.product.title, locale)} × ${line.quantity} — ${formatPrice(
      line.product.priceInMinorUnits * line.quantity,
      market,
    )}`;
    list.append(item);
  }
  const summaryTotal = document.createElement('p');
  summaryTotal.textContent = `${t('cart.total')}: ${formatPrice(cart.total(), market)}`;
  summary.append(summaryHeading, list, summaryTotal);

  const form = document.createElement('form');
  form.className = 'checkout-form';
  form.noValidate = false;
  const contactHeading = document.createElement('h2');
  contactHeading.textContent = t('checkout.contact');
  form.append(
    contactHeading,
    createField(
      { id: 'name', label: t('checkout.name'), type: 'text', autocomplete: 'name', required: true },
      t,
    ),
    createField(
      {
        id: 'email',
        label: t('checkout.email'),
        type: 'email',
        autocomplete: 'email',
        required: true,
      },
      t,
    ),
    createField(
      {
        id: 'address',
        label: t('checkout.address'),
        type: 'text',
        autocomplete: 'street-address',
        required: true,
      },
      t,
    ),
    createField(
      {
        id: 'card-number',
        label: t('checkout.card.number'),
        type: 'text',
        autocomplete: 'cc-number',
        inputmode: 'numeric',
        required: true,
      },
      t,
    ),
    createField(
      {
        id: 'card-expiry',
        label: t('checkout.card.expiry'),
        type: 'text',
        autocomplete: 'cc-exp',
        hint: t('checkout.card.hint'),
        pattern: '(0[1-9]|1[0-2])/[0-9]{2}',
        required: true,
        errorKey: 'checkout.error.expiry',
      },
      t,
    ),
    createField(
      {
        id: 'card-csc',
        label: t('checkout.card.csc'),
        type: 'text',
        autocomplete: 'cc-csc',
        inputmode: 'numeric',
        required: true,
      },
      t,
    ),
  );

  const submit = createButton({ label: t('checkout.submit'), type: 'submit' });
  form.append(submit);

  const status = document.createElement('p');
  status.className = 'checkout-status visually-hidden';
  status.setAttribute('role', 'status');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const total = cart.total();
    void payments.charge(total, market.currency).then((result) => {
      if (!result.ok) {
        status.textContent = t('checkout.error.payment');
        status.classList.remove('visually-hidden');
        return;
      }
      cart.clear();
      domainEvents.emit('checkout:completed', { total, currency: market.currency });
      const success = document.createElement('section');
      success.setAttribute('role', 'status');
      const successHeading = document.createElement('h2');
      successHeading.textContent = t('checkout.success');
      const successText = document.createElement('p');
      successText.textContent = t('checkout.success.description');
      success.append(successHeading, successText);
      form.replaceWith(success);
    });
  });

  const layout = document.createElement('div');
  layout.dataset.reveal = 'true';
  layout.className = 'checkout-layout';
  layout.append(summary, form, status);
  section.append(layout);
  return section;
}
