import { normalizeSku } from './sku.mjs';

const TIERS = [[100, 15], [20, 10], [5, 5]]; // [min qty, percent off the line]
const halfUp = (num, den) => Math.floor((num * 2 + den) / (den * 2));

export function quote(lines, priceBook, { taxBps = 0 } = {}) {
  const out = [];
  let subtotal = 0;
  for (const l of lines) {
    const sku = normalizeSku(l.sku);
    const unit = priceBook[sku];
    if (unit === undefined) throw new RangeError(`no price for ${sku}`);
    const gross = unit * l.qty;
    const pct = (TIERS.find(([min]) => l.qty >= min) ?? [0, 0])[1];
    const discount = halfUp(gross * pct, 100);
    const net = gross - discount;
    out.push({ sku, qty: l.qty, unit, gross, discount, net });
    subtotal += net;
  }
  const tax = halfUp(subtotal * taxBps, 10000);
  const shipping = subtotal >= 5000 ? 0 : 499;
  return { lines: out, subtotal, tax, shipping, total: subtotal + tax + shipping };
}
