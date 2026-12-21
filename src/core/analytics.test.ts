import { describe, expect, it, vi } from 'vitest';
import { attachAnalytics, createDomainAnalytics } from './analytics';
import { domainEvents } from './event-bus';

describe('analítica de dominio', () => {
  it('reenvía eventos del bus al colector y permite desconectar', () => {
    const sink = vi.fn();
    const analytics = createDomainAnalytics(sink);
    const detach = attachAnalytics(analytics);
    domainEvents.emit('cart:item-added', { productId: 'p1' });
    expect(sink).toHaveBeenCalledWith('cart:item-added', { productId: 'p1' });
    detach();
    domainEvents.emit('cart:item-added', { productId: 'p2' });
    expect(sink).toHaveBeenCalledTimes(1);
  });
});
