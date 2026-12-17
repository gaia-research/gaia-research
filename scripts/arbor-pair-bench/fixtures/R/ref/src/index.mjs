import { createClock } from './clock.mjs';
import { createWarehouses } from './warehouse.mjs';
import { createReservations } from './reserve.mjs';
import { createConfirmer } from './confirm.mjs';
import { sweep } from './expiry.mjs';
import { quote } from './quote.mjs';
import { listReservations } from './page.mjs';

export function createStockroom({ warehouses: defs, clock = createClock(), ttlMs } = {}) {
  const warehouses = createWarehouses(defs);
  const reservations = createReservations({ warehouses, clock, ttlMs });
  const confirmer = createConfirmer({ reservations, warehouses, clock });
  return {
    clock, warehouses, reservations,
    reserve: reservations.reserve, release: reservations.release, available: reservations.available, get: reservations.get,
    confirm: confirmer.confirm, sweep: () => sweep({ reservations, clock }), quote, list: (opts) => listReservations(reservations, opts),
  };
}
