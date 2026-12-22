import { createButton } from '../../components/button';
import { formatPrice, localized, type MessageKey } from '../../core/i18n';
import { domainEvents } from '../../core/event-bus';
import type { CartStore, Market, PaymentProvider } from '../../core/contracts';

const DRAFT_KEY = 'pbe-checkout-draft';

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
  type?: string;
  autocomplete: string;
  required?: boolean;
  hint?: string;
  pattern?: string;
  inputmode?: string;
  errorKey?: MessageKey;
  /** Los campos no sensibles se guardan como borrador local; los de tarjeta nunca. */
  draft?: boolean;
}

type Draft = Record<string, string | boolean>;

function readDraft(): Draft {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '{}');
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    return parsed as Draft;
  } catch {
    return {};
  }
}

function createField(
  options: FieldOptions,
  t: (key: MessageKey) => string,
  draft: Draft,
): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'field';

  const label = document.createElement('label');
  label.htmlFor = options.id;
  label.textContent = options.label;

  const input = document.createElement('input');
  input.id = options.id;
  input.name = options.id;
  input.type = options.type ?? 'text';
  input.setAttribute('autocomplete', options.autocomplete);
  if (options.required) input.required = true;
  if (options.pattern) input.pattern = options.pattern;
  if (options.inputmode) input.inputMode = options.inputmode;

  const describedBy: string[] = [];
  if (options.hint) {
    const hintId = `${options.id}-hint`;
    describedBy.push(hintId);
    const hint = document.createElement('small');
    hint.id = hintId;
    hint.textContent = options.hint;
    wrapper.append(hint);
  }

  const errorKey =
    options.errorKey ??
    (options.type === 'email' ? 'checkout.error.email' : 'checkout.error.required');
  const errorId = `${options.id}-error`;
  describedBy.push(errorId);
  input.setAttribute('aria-describedby', describedBy.join(' '));
  input.dataset.errorKey = errorKey;
  if (options.draft) input.dataset.draft = 'true';

  const error = document.createElement('small');
  error.className = 'field-error';
  error.id = errorId;
  error.textContent = t(errorKey);

  if (typeof draft[options.id] === 'string' && input.type !== 'checkbox') {
    input.value = draft[options.id] as string;
  }

  input.addEventListener('input', () => {
    input.setCustomValidity('');
    input.removeAttribute('aria-invalid');
    wrapper.removeAttribute('data-invalid');
  });

  wrapper.append(label, input, error);
  return wrapper;
}

function createFieldset(legendText: string, className = ''): HTMLFieldSetElement {
  const fieldset = document.createElement('fieldset');
  if (className) fieldset.className = className;
  const legend = document.createElement('legend');
  legend.textContent = legendText;
  fieldset.append(legend);
  return fieldset;
}

/**
 * Checkout en dos pasos con dirección de entrega y facturación separadas, validación
 * inline traducida, resumen persistente y borrador local de campos no sensibles (I8).
 */
export function createCheckoutPage(options: CheckoutPageOptions): HTMLElement {
  const { cart, payments, market, locale, t } = options;
  const draft = readDraft();
  const section = document.createElement('section');
  section.className = 'checkout-page';

  const heading = document.createElement('h1');
  heading.textContent = t('checkout.title');
  heading.dataset.reveal = 'true';
  const description = document.createElement('p');
  description.textContent = t('checkout.description');
  section.append(heading, description);

  const steps = document.createElement('ol');
  steps.className = 'checkout-steps';
  steps.setAttribute('aria-label', t('checkout.step.label'));
  const stepLabels = [t('checkout.step.details'), t('checkout.step.payment')];
  const stepItems = stepLabels.map((label) => {
    const item = document.createElement('li');
    item.textContent = label;
    steps.append(item);
    return item;
  });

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

  const detailsStep = createFieldset(t('checkout.step.details'), 'checkout-step');
  detailsStep.dataset.step = '1';
  detailsStep.append(
    createField(
      { id: 'name', label: t('checkout.name'), autocomplete: 'name', required: true, draft: true },
      t,
      draft,
    ),
    createField(
      {
        id: 'email',
        label: t('checkout.email'),
        type: 'email',
        autocomplete: 'email',
        required: true,
        draft: true,
      },
      t,
      draft,
    ),
  );
  const shipping = createFieldset(t('checkout.shipping'), 'checkout-subfieldset');
  shipping.append(
    createField(
      {
        id: 'address',
        label: t('checkout.address'),
        autocomplete: 'street-address',
        required: true,
        draft: true,
      },
      t,
      draft,
    ),
    createField(
      {
        id: 'city',
        label: t('checkout.city'),
        autocomplete: 'address-level2',
        required: true,
        draft: true,
      },
      t,
      draft,
    ),
    createField(
      {
        id: 'postal-code',
        label: t('checkout.postalCode'),
        autocomplete: 'postal-code',
        pattern: '[A-Za-z0-9][A-Za-z0-9 -]{2,9}',
        required: true,
        errorKey: 'checkout.error.postal',
        draft: true,
      },
      t,
      draft,
    ),
    createField(
      {
        id: 'country',
        label: t('checkout.country'),
        autocomplete: 'country-name',
        required: true,
        draft: true,
      },
      t,
      draft,
    ),
  );
  detailsStep.append(shipping);

  const continueButton = createButton({
    label: t('checkout.action.continue'),
    type: 'button',
  });
  detailsStep.append(continueButton);

  const paymentStep = createFieldset(t('checkout.step.payment'), 'checkout-step');
  paymentStep.dataset.step = '2';

  const billing = createFieldset(t('checkout.billing.title'), 'checkout-subfieldset');
  const sameAddressWrapper = document.createElement('div');
  sameAddressWrapper.className = 'field field--checkbox';
  const sameAddress = document.createElement('input');
  sameAddress.id = 'billing-same';
  sameAddress.type = 'checkbox';
  sameAddress.checked = draft['billing-same'] !== false && draft['billing-same'] !== 'false';
  sameAddress.dataset.draft = 'true';
  const sameAddressLabel = document.createElement('label');
  sameAddressLabel.htmlFor = 'billing-same';
  sameAddressLabel.textContent = t('checkout.billing.same');
  sameAddressWrapper.append(sameAddress, sameAddressLabel);

  const billingFields = [
    createField(
      {
        id: 'billing-address',
        label: t('checkout.billing.address'),
        autocomplete: 'billing street-address',
        required: true,
        draft: true,
      },
      t,
      draft,
    ),
    createField(
      {
        id: 'billing-city',
        label: t('checkout.billing.city'),
        autocomplete: 'billing address-level2',
        required: true,
        draft: true,
      },
      t,
      draft,
    ),
    createField(
      {
        id: 'billing-postal-code',
        label: t('checkout.billing.postalCode'),
        autocomplete: 'billing postal-code',
        pattern: '[A-Za-z0-9][A-Za-z0-9 -]{2,9}',
        required: true,
        errorKey: 'checkout.error.postal',
        draft: true,
      },
      t,
      draft,
    ),
    createField(
      {
        id: 'billing-country',
        label: t('checkout.billing.country'),
        autocomplete: 'billing country-name',
        required: true,
        draft: true,
      },
      t,
      draft,
    ),
  ];
  billing.append(sameAddressWrapper, ...billingFields);

  const card = createFieldset(t('checkout.card.title'), 'checkout-subfieldset');
  card.append(
    createField(
      {
        id: 'card-number',
        label: t('checkout.card.number'),
        autocomplete: 'cc-number',
        inputmode: 'numeric',
        pattern: '[0-9 ]{13,23}',
        required: true,
        errorKey: 'checkout.error.cardNumber',
      },
      t,
      draft,
    ),
    createField(
      {
        id: 'card-expiry',
        label: t('checkout.card.expiry'),
        autocomplete: 'cc-exp',
        hint: t('checkout.card.hint'),
        pattern: '(0[1-9]|1[0-2])/[0-9]{2}',
        required: true,
        errorKey: 'checkout.error.expiry',
      },
      t,
      draft,
    ),
    createField(
      {
        id: 'card-csc',
        label: t('checkout.card.csc'),
        autocomplete: 'cc-csc',
        inputmode: 'numeric',
        pattern: '[0-9]{3,4}',
        required: true,
        errorKey: 'checkout.error.csc',
      },
      t,
      draft,
    ),
  );

  const backButton = createButton({
    label: t('checkout.action.back'),
    variant: 'secondary',
    type: 'button',
  });
  const submit = createButton({ label: t('checkout.submit'), type: 'submit' });
  paymentStep.append(billing, card, backButton, submit);

  form.append(detailsStep, paymentStep);

  const status = document.createElement('p');
  status.className = 'checkout-status visually-hidden';
  status.setAttribute('role', 'status');

  function saveDraft(): void {
    const next: Draft = {};
    for (const input of form.querySelectorAll<HTMLInputElement>('[data-draft]')) {
      next[input.id] = input.type === 'checkbox' ? input.checked : input.value;
    }
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {
      // Borrador opcional.
    }
  }

  function controlsIn(step: HTMLFieldSetElement): Array<HTMLInputElement | HTMLButtonElement> {
    return Array.from(step.querySelectorAll<HTMLInputElement | HTMLButtonElement>('input, button'));
  }

  /** Valida con mensajes traducidos y enfoca el primer campo inválido. */
  function validateFields(inputs: HTMLInputElement[]): boolean {
    let firstInvalid: HTMLInputElement | undefined;
    for (const input of inputs) {
      input.setCustomValidity('');
      const wrapper = input.closest<HTMLElement>('.field');
      if (input.disabled || input.checkValidity()) {
        input.removeAttribute('aria-invalid');
        wrapper?.removeAttribute('data-invalid');
        continue;
      }
      const errorKey = input.dataset.errorKey as MessageKey | undefined;
      if (errorKey) input.setCustomValidity(t(errorKey));
      input.setAttribute('aria-invalid', 'true');
      wrapper?.setAttribute('data-invalid', 'true');
      firstInvalid ??= input;
    }
    firstInvalid?.reportValidity();
    firstInvalid?.focus();
    return !firstInvalid;
  }

  function syncBilling(): void {
    const same = Boolean(sameAddress.checked);
    for (const field of billingFields) {
      const input = field.querySelector('input')!;
      input.disabled = same || Boolean(paymentStep.hidden);
      input.required = !same;
    }
    saveDraft();
  }

  function showStep(step: 1 | 2): void {
    detailsStep.hidden = step !== 1;
    paymentStep.hidden = step !== 2;
    for (const control of controlsIn(detailsStep)) control.disabled = step !== 1;
    for (const control of controlsIn(paymentStep)) control.disabled = step !== 2;
    stepItems.forEach((item, index) => {
      if (index + 1 === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    syncBilling();
  }

  continueButton.addEventListener('click', () => {
    if (!validateFields(Array.from(detailsStep.querySelectorAll('input')))) return;
    showStep(2);
    paymentStep.querySelector<HTMLInputElement>('input:not(:disabled)')?.focus();
  });

  backButton.addEventListener('click', () => {
    showStep(1);
    detailsStep.querySelector<HTMLInputElement>('input')?.focus();
  });

  sameAddress.addEventListener('change', () => {
    syncBilling();
    if (!sameAddress.checked) billingFields[0]?.querySelector('input')?.focus();
  });

  function onDraftEvent(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (input?.dataset?.draft) saveDraft();
  }
  form.addEventListener('input', onDraftEvent);
  form.addEventListener('change', onDraftEvent);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateFields(Array.from(form.querySelectorAll('input')))) return;
    submit.disabled = true;
    const total = cart.total();
    void payments.charge(total, market.currency).then((result) => {
      if (!result.ok) {
        submit.disabled = false;
        status.textContent = t('checkout.error.payment');
        status.classList.remove('visually-hidden');
        return;
      }
      cart.clear();
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Borrador opcional.
      }
      domainEvents.emit('checkout:completed', { total, currency: market.currency });
      const success = document.createElement('section');
      success.setAttribute('role', 'status');
      const successHeading = document.createElement('h2');
      successHeading.textContent = t('checkout.success');
      const successText = document.createElement('p');
      successText.textContent = t('checkout.success.description');
      success.append(successHeading, successText);
      steps.remove();
      form.replaceWith(success);
      summary.remove();
    });
  });

  showStep(1);

  const mainColumn = document.createElement('div');
  mainColumn.className = 'checkout-main';
  mainColumn.append(steps, form, status);

  const layout = document.createElement('div');
  layout.dataset.reveal = 'true';
  layout.className = 'checkout-layout';
  layout.append(summary, mainColumn);
  section.append(layout);
  return section;
}
