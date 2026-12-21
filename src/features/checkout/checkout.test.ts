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

describe('createCheckoutPage', () => {
  it('usa autofill y ayuda nativa en los campos', async () => {
    const { page } = mount();
    const form = page.querySelector('form')!;
    expect(form.querySelector<HTMLInputElement>('#name')?.autocomplete).toBe('name');
    expect(form.querySelector<HTMLInputElement>('#email')?.autocomplete).toBe('email');
    expect(form.querySelector<HTMLInputElement>('#card-number')?.autocomplete).toBe('cc-number');
    expect(form.querySelector<HTMLInputElement>('#card-expiry')?.getAttribute('pattern')).toBe(
      '(0[1-9]|1[0-2])/[0-9]{2}',
    );
    expect(form.querySelector('#card-expiry')?.getAttribute('aria-describedby')).toBe(
      'card-expiry-hint',
    );
    await expectNoA11yViolations(page);
  });

  it('confirma el pedido, vacía el carrito y publica el evento de dominio', async () => {
    const completed = vi.fn();
    const off = domainEvents.on('checkout:completed', completed);
    const { cart, page } = mount();
    const form = page.querySelector('form')!;
    const values: Record<string, string> = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      address: 'Calle Falsa 1',
      'card-number': '4242424242424242',
      'card-expiry': '12/30',
      'card-csc': '123',
    };
    for (const [id, value] of Object.entries(values)) {
      form.querySelector<HTMLInputElement>(`#${id}`)!.value = value;
    }
    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));

    await vi.waitFor(() => {
      expect(page.querySelector('[role="status"] h2')?.textContent).toBe('Pedido confirmado');
    });
    expect(page.querySelector('form')).toBeNull();
    expect(cart.items()).toEqual([]);
    expect(completed).toHaveBeenCalledWith({ total: 7900, currency: 'EUR' });
    off();
  });

  it('muestra el resumen con el total del carrito', () => {
    const { page } = mount();
    expect(page.querySelector('.checkout-summary')?.textContent).toContain('Mochila urbana');
    expect(page.querySelector('.checkout-summary')?.textContent).toContain('79,00');
  });
});
