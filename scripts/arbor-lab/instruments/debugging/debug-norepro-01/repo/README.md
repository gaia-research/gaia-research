# settlekit

Payment intake and nightly settlement export for our merchant tenants.

- `settlekit/service.py`: handles payment posts from tenant point-of-sale integrations.
- `settlekit/client.py`: the client library the integrations use to post payments.
- `settlekit/store.py`: payment storage with idempotency-key deduplication.
- `settlekit/export.py`: the nightly settlement export and its totals.
- `config/tenants.json`: tenant settings for local development (demo tenants only;
  production settings live in the deployment, not in this repository).

Run the tests with:

    python3 -m unittest

The rules the code follows are in `docs/settlement.md`.
