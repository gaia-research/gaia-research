import { normalizeSku } from './sku.mjs';

export const DEFAULT_TTL_MS = 15 * 60 * 1000;
export class InsufficientStock extends Error { constructor(shortfall) { super('insufficient stock'); this.shortfall = shortfall; } }
export class DuplicateReservation extends Error {}
export class UnknownReservation extends Error {}
export class InvalidState extends Error {}

// A hold counts against stock only while it is active: status held and strictly before expiresAt.
export function isActive(r, now) { return r.status === 'held' && now < r.expiresAt; }

export function createReservations({ warehouses, clock, ttlMs = DEFAULT_TTL_MS }) {
  const byId = new Map();
  let seq = 0;

  const view = (r) => ({ id: r.id, seq: r.seq, customer: r.customer, status: r.status, expiresAt: r.expiresAt, key: r.key ?? null, confirmedAt: r.confirmedAt ?? null, allocations: r.allocations.map((a) => ({ ...a })) });
  const record = (id) => { const r = byId.get(id); if (!r) throw new UnknownReservation(id); return r; };
  const held = (wh, sku) => {
    let n = 0;
    for (const r of byId.values()) if (isActive(r, clock.now())) for (const a of r.allocations) if (a.wh === wh && a.sku === sku) n += a.qty;
    return n;
  };
  const free = (wh, sku) => warehouses.onHand(wh, sku) - held(wh, sku);

  function mergeLines(lines) {
    const m = new Map();
    for (const l of lines) {
      if (!Number.isInteger(l.qty) || l.qty <= 0) throw new RangeError(`qty must be a positive integer: ${l.qty}`);
      const sku = normalizeSku(l.sku);
      m.set(sku, (m.get(sku) ?? 0) + l.qty);
    }
    return m;
  }

  return {
    record,
    records: () => [...byId.values()],
    get: (id) => view(record(id)),
    available(sku) {
      const k = normalizeSku(sku);
      return warehouses.list().reduce((n, wh) => n + free(wh, k), 0);
    },
    reserve({ id, lines, customer }) {
      if (byId.has(id)) throw new DuplicateReservation(id);
      const need = mergeLines(lines);
      const allocations = [];
      const shortfall = [];
      for (const [sku, qty] of need) {
        let left = qty;
        for (const wh of warehouses.list()) {
          if (left === 0) break;
          const take = Math.min(left, free(wh, sku));
          if (take > 0) { allocations.push({ wh, sku, qty: take }); left -= take; }
        }
        if (left > 0) shortfall.push({ sku, short: left });
      }
      if (shortfall.length) throw new InsufficientStock(shortfall);
      byId.set(id, { id, customer, seq: ++seq, status: 'held', createdAt: clock.now(), expiresAt: clock.now() + ttlMs, allocations });
      return view(byId.get(id));
    },
    release(id) {
      const r = record(id);
      if (r.status === 'confirmed') throw new InvalidState(`${id} is confirmed`);
      if (r.status === 'held') r.status = 'released';
      return view(r);
    },
    view,
  };
}
