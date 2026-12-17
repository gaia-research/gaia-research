# tally

A small command-line expense ledger. It reads a CSV export of bank
transactions and prints entries and summaries.

    python3 -m tally list data/statements/2026-11.csv

CSV columns: `date,category,amount,note`. Dates are `YYYY-MM-DD`, amounts are
decimal strings such as `12.50` or `-3.00` (negative means money spent).

Run the tests with:

    python3 -m unittest

Build a source archive with `python3 tools/make_dist.py`. Releases are
uploaded to PyPI as `tally-ledger`.
