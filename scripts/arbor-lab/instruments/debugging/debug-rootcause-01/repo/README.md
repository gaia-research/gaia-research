# tabkit

Small helpers for invoices: line totals, tax, currency conversion, proration
and display formatting. Amounts are `decimal.Decimal`; pass them in as `str`,
`int` or `Decimal` (floats are rejected).

Run the tests with:

    python3 -m unittest

See `docs/money.md` for how amounts are rounded.
