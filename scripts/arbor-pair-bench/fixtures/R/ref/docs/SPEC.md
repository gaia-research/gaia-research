# stockroom — specification

Inventory reservation for a multi-warehouse shop. Money is integer cents; time is integer milliseconds from an injectable clock.

## SKUs
A SKU is canonicalised everywhere it enters the library (stock definitions, reservation lines, quote lines): trimmed, upper-cased, runs of whitespace or underscores become a single hyphen. The result must be A-Z/0-9 groups joined by single hyphens, otherwise `InvalidSku`. Price books and stock definitions are keyed by the canonical form.

## Warehouses and allocation
Warehouses are used in fulfilment order: lower `priority` number first, ties broken by `id` ascending. A line is filled by taking as much as is free from the first warehouse, then the next, and so on; a line may be split across warehouses. Free stock = on hand minus the quantity held by **active** holds.

## Reservations
- `reserve({id, lines, customer})`: `qty` must be a positive integer (`RangeError` otherwise). Lines naming the same SKU are **summed** before allocation. The reservation is **all-or-nothing**: if any SKU cannot be fully filled, `InsufficientStock` is thrown (with the per-SKU shortfall) and **no state changes at all**. A reservation id is never reused, even after release or expiry (`DuplicateReservation`).
- A hold lasts `ttlMs` (default 15 minutes) from creation. A hold is active only while `now < expiresAt`; **at exactly `expiresAt` it is no longer active** and no longer counts against stock, whether or not `sweep` has run.
- `release(id)`: held -> released. Releasing a released or expired reservation changes nothing and does not throw. Releasing a confirmed reservation throws `InvalidState`.

## Confirmation
`confirm(id, key)` consumes the held stock (decrements on hand at each allocated warehouse). `key` is a required idempotency key.
- The same key for the same, already confirmed reservation returns the original result and changes nothing. A different key on an already confirmed reservation throws `AlreadyConfirmed`.
- A key is bound to the first reservation it confirms. Using it for any other reservation throws `KeyConflict`.
- An inactive hold (expired, released) throws `Expired`, whether or not `sweep` has run, and decrements nothing.
- Confirmation is atomic: if on-hand stock was lowered after the hold so that any allocation can no longer be consumed, `StockChanged` is thrown and **every** warehouse's stock is exactly as before the call.

## Expiry sweep
`sweep()` marks every **held** reservation with `now >= expiresAt` as `expired` and returns their ids, earliest `expiresAt` first, ties by id. Confirmed and released reservations are never touched. A second sweep with nothing new due returns `[]`.

## Quote
`quote(lines, priceBook, {taxBps})`:
- Line gross = unit price x qty. Tier discount on the **line gross**, rounded half-up to a whole cent **once per line**: 5% at qty >= 5, 10% at qty >= 20, 15% at qty >= 100 (highest tier reached applies).
- `subtotal` = sum of line nets. `tax` = subtotal x taxBps / 10000, rounded half-up **once for the whole order** (not per line). Shipping is not taxed.
- Shipping is 0 when the **discounted** subtotal is at least 5000, otherwise 499.
- `total` = subtotal + tax + shipping. An unknown SKU throws `RangeError`.

## Listing
`list({cursor, limit = 20, status})` returns reservations in creation order, `limit` an integer 1..100 (`RangeError` otherwise; no clamping). The cursor is opaque and must keep paging correct while reservations are created or change status between calls: no item is skipped or repeated. `nextCursor` is null on the last page.
