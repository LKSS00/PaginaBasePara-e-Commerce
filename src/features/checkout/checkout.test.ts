import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCheckoutPage } from './checkout-page';
import { createCartStore } from '../../core/cart';
import { createMockPaymentProvider } from '../../core/payment';
import { domainEvents } from '../../core/event-bus';
import { createTranslator } from '../../core/i18n';
import { products } from '../../content/products';
import type { Market } from '../../core/contracts';
import { expectNoA11yViolations } from '../../../tests/setup';

const t = createTranslator('es');
const market: Market = { code: 'es-ES', currency: 'EUR', locale: 'es-ES' };

const STEP_ONE = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  address: 'Calle Falsa 1',
  city: 'Madrid',
  'postal-code': '28001',
  country: 'España',
};

const STEP_TWO = {
  'card-number': '4242424242424242',
  'card-expiry': '12/30',
  'card-csc': '123',
};

beforeEach(() => localStorage.clear());
afterEach(() => {
  document.body.innerHTML = '';
});

function mount() {
  const cart = createCartStore();
  cart.add(products[0]!);
  const page = createCheckoutPage({
    cart,
    payments: createMockPaymentProvider(),
    market,
    locale: 'es',
    t,
  });
  document.body.append(page);
  return { cart, page };
}

function fill(form: HTMLFormElement, values: Record<string, string>): void {
  for (const [id, value] of Object.entries(values)) {
    const input = form.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

function continueToPayment(page: HTMLElement): HTMLFormElement {
  const form = page.querySelector<HTMLFormElement>('form')!;
  fill(form, STEP_ONE);
  form.querySelector<HTMLButtonElement>('[type="button"]')!.click();
  return form;
}

describe('createCheckoutPage', () => {
  it('usa autofill y ayuda nativa en los campos', async () => {
    const { page } = mount();
    const form = page.querySelector('form')!;
    expect(form.querySelector<HTMLInputElement>('#name')?.autocomplete).toBe('name');
    expect(form.querySelector<HTMLInputElement>('#email')?.autocomplete).toBe('email');
    expect(form.querySelector<HTMLInputElement>('#billing-address')?.autocomplete).toBe(
      'billing street-address',
    );
    expect(form.querySelector<HTMLInputElement>('#card-number')?.autocomplete).toBe('cc-number');
    expect(form.querySelector<HTMLInputElement>('#card-expiry')?.getAttribute('pattern')).toBe(
      '(0[1-9]|1[0-2])/[0-9]{2}',
    );
    expect(form.querySelector('#card-expiry')?.getAttribute('aria-describedby')).toContain(
      'card-expiry-hint',
    );
    expect(page.querySelector('.checkout-steps [aria-current="step"]')?.textContent).toBe(
      'Contacto y entrega',
    );
    await expectNoA11yViolations(page);
  });

  it('avanza al pago solo cuando los datos de entrega son válidos', () => {
    const { page } = mount();
    const form = page.querySelector<HTMLFormElement>('form')!;
    const steps = Array.from(page.querySelectorAll<HTMLFieldSetElement>('.checkout-step'));

    expect(steps[0]?.hidden).toBe(false);
    expect(steps[1]?.hidden).toBe(true);
    expect(form.querySelector<HTMLInputElement>('#card-number')?.disabled).toBe(true);

    form.querySelector<HTMLButtonElement>('button[type="button"]')?.click();
    expect(steps[0]?.hidden).toBe(false);

    fill(form, STEP_ONE);
    form.querySelector<HTMLButtonElement>('button[type="button"]')?.click();
    expect(steps[0]?.hidden).toBe(true);
    expect(steps[1]?.hidden).toBe(false);
    expect(form.querySelector<HTMLInputElement>('#card-number')?.disabled).toBe(false);
    expect(page.querySelector('.checkout-steps [aria-current="step"]')?.textContent).toBe(
      'Facturación y pago',
    );

    page.querySelector<HTMLButtonElement>('.checkout-step[data-step="2"] button')?.click();
    expect(steps[0]?.hidden).toBe(false);
  });

  it('permite separar la dirección de facturación de la de entrega', () => {
    const { page } = mount();
    const form = continueToPayment(page);
    const same = form.querySelector<HTMLInputElement>('#billing-same')!;
    const billingAddress = form.querySelector<HTMLInputElement>('#billing-address')!;

    expect(same.checked).toBe(true);
    expect(billingAddress.disabled).toBe(true);
    expect(billingAddress.required).toBe(false);

    same.checked = false;
    same.dispatchEvent(new Event('change', { bubbles: true }));
    expect(billingAddress.disabled).toBe(false);
    expect(billingAddress.required).toBe(true);
  });

  it('muestra mensajes traducidos y accesibles cuando un campo falla', async () => {
    const { page } = mount();
    const form = page.querySelector<HTMLFormElement>('form')!;
    fill(form, { ...STEP_ONE, email: 'correo-invalido' });
    form.querySelector<HTMLButtonElement>('button[type="button"]')?.click();

    const email = form.querySelector<HTMLInputElement>('#email')!;
    expect(email.closest('.field')?.getAttribute('data-invalid')).toBe('true');
    expect(form.querySelector('#email-error')?.textContent).toBe(
      'Introduce un correo electrónico válido.',
    );

    fill(form, { email: 'ada@example.com' });
    expect(email.closest('.field')?.getAttribute('data-invalid')).toBeNull();
    await expectNoA11yViolations(page);
  });

  it('guarda un borrador local sin almacenar datos de tarjeta', () => {
    mount();
    document.body.innerHTML = '';
    const { page } = mount();
    const form = continueToPayment(page);
    fill(form, STEP_TWO);
    form
      .querySelector<HTMLInputElement>('#card-number')!
      .dispatchEvent(new Event('input', { bubbles: true }));

    const draft = JSON.parse(localStorage.getItem('pbe-checkout-draft') ?? '{}');
    expect(draft.name).toBe('Ada Lovelace');
    expect(draft['postal-code']).toBe('28001');
    expect(draft['card-number']).toBeUndefined();
    expect(draft['card-csc']).toBeUndefined();
  });

  it('recupera el borrador al volver a entrar al checkout', () => {
    const first = mount();
    continueToPayment(first.page);
    document.body.innerHTML = '';
    const { page } = mount();
    expect(page.querySelector<HTMLInputElement>('#name')?.value).toBe('Ada Lovelace');
  });

  it('confirma el pedido, vacía el carrito y publica el evento de dominio', async () => {
    const completed = vi.fn();
    const off = domainEvents.on('checkout:completed', completed);
    const { cart, page } = mount();
    const form = continueToPayment(page);
    fill(form, STEP_TWO);
    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));

    await vi.waitFor(() => {
      expect(page.querySelector('[role="status"] h2')?.textContent).toBe('Pedido confirmado');
    });
    expect(page.querySelector('form')).toBeNull();
    expect(page.querySelector('.checkout-summary')).toBeNull();
    expect(cart.items()).toEqual([]);
    expect(localStorage.getItem('pbe-checkout-draft')).toBeNull();
    expect(completed).toHaveBeenCalledWith({ total: 7900, currency: 'EUR' });
    off();
  });

  it('muestra el resumen con el total del carrito', () => {
    const { page } = mount();
    expect(page.querySelector('.checkout-summary')?.textContent).toContain('Mochila urbana');
    expect(page.querySelector('.checkout-summary')?.textContent).toContain('79,00');
  });
});
