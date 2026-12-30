# Settlement rules

## Payments

A payment post carries: `tenant`, `idempotency_key`, `txn_ref`, `amount_cents`,
`kind` (`sale` or `refund`) and `received_at` (ISO 8601 with a UTC offset).

- `amount_cents` is a positive integer. `kind` says the direction: a refund
  reduces the net.
- `txn_ref` is the processor's reference. It is **not unique**: split tenders,
  partial captures and re-authorisations produce several payments with the same
  `txn_ref`, sometimes with the same amount. Each of them appears as its own line
  on the processor statement. Never deduplicate on `txn_ref`.

## Idempotency

- The `idempotency_key` identifies one payment request. Keys are opaque and
  case-sensitive (`pf-A1` and `pf-a1` are different keys). Surrounding
  whitespace is not significant and is trimmed.
- A post whose `(tenant, idempotency_key)` has been seen before is acknowledged
  and ignored. Keys are scoped per tenant.
- The client retries a post that times out, with the same key, so a timeout
  after the server has stored the payment cannot create a second row.
- If an integration does not pass a key, the client creates one per `submit()`
  call; retries inside that call reuse it. An integration that may submit the
  same payment again (for example after a restart) must pass its own stable key.
  The server cannot tell such a resubmission from a new payment.

## Settlement day

Each tenant has `utc_offset_minutes` in its settings (fixed offsets; tenants in
regions with daylight saving pick their standard offset). A payment belongs to
the settlement day of its `received_at` in that offset: from 00:00:00 local,
inclusive, to the next 00:00:00 local, exclusive.

## Export

The export lists every stored payment of the tenant whose settlement day is the
requested day, in the order they were stored, and the totals: `sales_cents`,
`refunds_cents`, `net_cents = sales_cents - refunds_cents`, and `rows`.
Rows are read from the store in pages using the last seen sequence number as
the cursor, so payments stored while an export runs are never read twice.
