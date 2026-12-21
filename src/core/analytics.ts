import { domainEvents } from './event-bus';
import type { Analytics } from './contracts';

/** Analítica de demostración: reenvía eventos de dominio a un colector inyectable. */
export function createDomainAnalytics(sink: (event: string, payload: unknown) => void): Analytics {
  return {
    track(event, payload) {
      sink(event, payload);
    },
  };
}

/** Instancia de ejemplo que conecta el bus con la analítica sin acoplar las features. */
export function attachAnalytics(analytics: Analytics): () => void {
  const offAdded = domainEvents.on('cart:item-added', (payload) =>
    analytics.track('cart:item-added', payload),
  );
  const offChanged = domainEvents.on('cart:changed', (payload) =>
    analytics.track('cart:changed', payload),
  );
  const offCompleted = domainEvents.on('checkout:completed', (payload) =>
    analytics.track('checkout:completed', payload),
  );
  return () => {
    offAdded();
    offChanged();
    offCompleted();
  };
}
