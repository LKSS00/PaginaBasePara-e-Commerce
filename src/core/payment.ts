import type { PaymentProvider } from './contracts';

/** Proveedor de pago de demostración: nunca procesa datos reales. */
export function createMockPaymentProvider(): PaymentProvider {
  return {
    async charge(amountInMinorUnits, _currency) {
      if (amountInMinorUnits <= 0) return { ok: false, id: 'sin-importe' };
      return { ok: true, id: `mock-${Date.now()}` };
    },
  };
}
