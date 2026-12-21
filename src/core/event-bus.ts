import type { DomainEventName, DomainEvents } from './contracts';

type Listener<K extends DomainEventName> = (payload: DomainEvents[K]) => void;

/** Bus de eventos tipado, small y sin dependencias. Permite desacoplar analítica e integraciones. */
export class EventBus {
  private readonly listeners = new Map<DomainEventName, Set<(payload: never) => void>>();

  on<K extends DomainEventName>(event: K, listener: Listener<K>): () => void {
    const bucket = this.listeners.get(event) ?? new Set();
    bucket.add(listener as (payload: never) => void);
    this.listeners.set(event, bucket);
    return () => {
      bucket.delete(listener as (payload: never) => void);
    };
  }

  emit<K extends DomainEventName>(event: K, payload: DomainEvents[K]): void {
    for (const listener of this.listeners.get(event) ?? []) {
      (listener as Listener<K>)(payload);
    }
  }
}

export const domainEvents = new EventBus();
