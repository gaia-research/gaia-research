# Ledger
- sqlglot/parsers/snowflake.py:554 (_parse_date_part / EXTRACT) — blocker — Sol — Snowflake EXTRACT(DOW FROM x) and DATE_PART(DOW, x) bypassed zero_based; fixed (EXTRACT_FUNCTIONS={"DOW"} + unmapped-name check in _parse_date_part), test added in tests/dialects/test_postgres.py.
- sqlglot/parsers/postgres.py:372 (_parse_date_part) — blocker — Sol — Postgres/Redshift DATE_PART('dow', x) bypassed zero_based; fixed, test added.
- sqlglot/parsers/snowflake.py (EXTRACT/DATE_PART with DAYOFWEEK) — nit — me — still parsed as Extract (existing tests deliberately expect that); declined, left unchanged.
- Own review found no other defects (transpile matrix across 16 dialects correct; full suite 1699 passed).

Review rounds: 2; reviewer model: GPT Sol (gpt-6-sol via Codex CLI; exact model/effort header not exposed). Final verdict: APPROVE.
