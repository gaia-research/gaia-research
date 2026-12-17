# Ledger
- sqlglot/dialects/postgres.py:12, trino.py:11 (generator.py:3957 path) | blocker (S2, rated by me: should) | Sol | Fixed: added EXTRACT_DATE_PART_MAPPING (Postgres ISOWEEK->WEEK; Trino ISOWEEK->WEEK, ISOYEAR->YEAR_OF_WEEK) plus test cases in tests/dialects/test_dialect.py.
- sqlglot/generator.py:3957 (S2, T-SQL part) | should | Sol | Declined: T-SQL uses its own DATEPART path and ISOYEAR has no datepart; needs an expression rewrite, out of scope. Follow-up.
- sqlglot/generator.py:3967 (S3 MySQL/Redshift/Oracle) | nit | Sol (labelled blocker) | Declined: these dialects have no ISO week/year EXTRACT field, needs per-dialect rewrites; out of scope. Follow-up.
- sqlglot/dialects/spark.py:25 (S1 reverse direction: Spark WEEK / Snowflake WEEKISO read -> other dialects) | nit | Sol (labelled blocker) | Declined: parse-side normalisation is pre-existing, ambiguous (WEEK means different things per dialect) and beyond this change's intent. Follow-up.
- Own review: full test suite passes (1683) before and after; no other problems found by me.
- Caveat: Sol's two runs returned differing findings; the first run's reply was lost to truncation and only the second was seen. No second review of the Postgres/Trino fix was run (small additive mapping, covered by tests).
Rounds: 1 review round, reviewed by gpt-6-sol (OpenAI, medium effort) via Codex.
