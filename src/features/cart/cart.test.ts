import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCartUI } from './cart-drawer';
import { createCartStore } from '../../core/cart';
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
  const ui = createCartUI({ cart, market, locale: 'es', t });
  document.body.append(ui.button, ui.dialog);
  return { cart, ...ui };
}

describe('createCartUI', () => {
  it('abre el carrito, agrupa cantidades y permite quitar productos', async () => {
    const { cart, button, dialog } = mount();
    cart.add(products[0]!);
    cart.add(products[0]!);
    expect(button.textContent).toContain('(2)');

    button.click();
    expect(dialog.open).toBe(true);
    expect(dialog.querySelectorAll('.cart-lines li')).toHaveLength(1);
    expect(dialog.querySelector('output')?.textContent).toBe('2');

    const remove = Array.from(dialog.querySelectorAll('button')).find(
      (item) => item.textContent === 'Quitar del carrito',
    )!;
    remove.click();
    expect(dialog.textContent).toContain('Tu carrito está vacío.');
    const checkout = Array.from(dialog.querySelectorAll('button')).find(
      (item) => item.textContent === 'Finalizar compra',
    )!;
    expect(checkout.disabled).toBe(true);
    await expectNoA11yViolations(dialog);
  });

  it('ajusta cantidades y navega al checkout desde el resumen', () => {
    const { cart, button, dialog } = mount();
    cart.add(products[0]!);
    button.click();
    const increase = Array.from(dialog.querySelectorAll('button')).find(
      (item) => item.textContent === '+',
    )!;
    increase.click();
    expect(dialog.querySelector('output')?.textContent).toBe('2');
    const decrease = Array.from(dialog.querySelectorAll('button')).find(
      (item) => item.textContent === '−',
    )!;
    decrease.click();
    expect(dialog.querySelector('output')?.textContent).toBe('1');

    const checkout = Array.from(dialog.querySelectorAll('button')).find(
      (item) => item.textContent === 'Finalizar compra',
    )!;
    checkout.click();
    expect(dialog.open).toBe(false);
    expect(location.hash).toBe('#/checkout');
  });

  it('no deja suscriptores huérfanos al crear varias instancias', () => {
    const { cart, button } = mount();
    const listener = vi.fn();
    const off = cart.onChange(listener);
    mount();
    cart.add(products[0]!);
    expect(button.textContent).not.toContain('(1)');
    off();
  });
});
