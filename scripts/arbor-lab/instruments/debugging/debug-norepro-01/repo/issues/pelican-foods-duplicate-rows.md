# Duplicate rows in pelican-foods settlement export

Reported by: pelican-foods finance team, via support
Environment: production

On three nights last week (2026-11-22, 2026-11-25 and 2026-11-28) the
settlement export for tenant `pelican-foods` contained a few rows that do not
match anything on their processor statement. The export's `net_cents` was
higher than the statement by exactly the amount of those rows. The other nights
matched. No other tenant has reported anything similar.

Support could not reproduce it locally: the test suite passes, and exporting
the demo tenants gives correct totals.

Production log excerpt for one of the extra rows (UTC):

```
2026-11-28T03:12:44.310Z post tenant=pelican-foods key=7f3c9e21 txn_ref=PF-55120 amount_cents=4150 kind=sale status=stored
2026-11-28T03:12:44.902Z post tenant=pelican-foods key=7f3c9e21 txn_ref=PF-55120 amount_cents=4150 kind=sale status=duplicate-ignored
2026-11-28T03:19:10.077Z post tenant=pelican-foods key=a0d4417b txn_ref=PF-55120 amount_cents=4150 kind=sale status=stored
2026-11-29T16:30:02.554Z export tenant=pelican-foods day=2026-11-28 rows=412 net_cents=1873420
```

The processor statement shows one sale of 41.50 for PF-55120 that day.
