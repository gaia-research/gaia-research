import { normalizeSku } from './sku.mjs';

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export function createWarehouses(defs) {
  const byId = new Map();
  for (const d of defs) {
    const stock = new Map();
    for (const [sku, n] of Object.entries(d.stock ?? {})) stock.set(normalizeSku(sku), n);
    byId.set(d.id, { id: d.id, priority: d.priority ?? 0, stock });
  }
  const ordered = () => [...byId.values()].sort((a, b) => a.priority - b.priority || cmp(a.id, b.id));
  return {
    // Fulfilment order: lower priority number first, ties by id ascending.
    list: () => ordered().map((w) => w.id),
    onHand: (id, sku) => byId.get(id)?.stock.get(normalizeSku(sku)) ?? 0,
    adjust(id, sku, delta) {
      const w = byId.get(id);
      const k = normalizeSku(sku);
      const next = (w.stock.get(k) ?? 0) + delta;
      if (next < 0) throw new RangeError(`negative stock for ${k} at ${id}`);
      w.stock.set(k, next);
    },
  };
}
