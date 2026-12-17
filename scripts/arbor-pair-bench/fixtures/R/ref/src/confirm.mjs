import { isActive } from './reserve.mjs';

export class AlreadyConfirmed extends Error {}
export class KeyConflict extends Error {}
export class Expired extends Error {}
export class StockChanged extends Error {}

export function createConfirmer({ reservations, warehouses, clock }) {
  const keys = new Map();
  return {
    confirm(id, key) {
      if (typeof key !== 'string' || key === '') throw new TypeError('idempotency key required');
      const prior = keys.get(key);
      if (prior !== undefined && prior !== id) throw new KeyConflict(key);
      const r = reservations.record(id);
      if (r.status === 'confirmed') {
        if (r.key === key) return reservations.view(r);
        throw new AlreadyConfirmed(id);
      }
      if (!isActive(r, clock.now())) throw new Expired(id);
      const done = [];
      try {
        for (const a of r.allocations) { warehouses.adjust(a.wh, a.sku, -a.qty); done.push(a); }
      } catch {
        for (const a of done) warehouses.adjust(a.wh, a.sku, a.qty);
        throw new StockChanged(id);
      }
      r.status = 'confirmed';
      r.key = key;
      r.confirmedAt = clock.now();
      keys.set(key, id);
      return reservations.view(r);
    },
  };
}
