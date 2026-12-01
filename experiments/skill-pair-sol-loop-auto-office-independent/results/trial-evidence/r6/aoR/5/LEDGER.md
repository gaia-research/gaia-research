# LEDGER: review of 4969e56 "fix(bigquery): translate ISO week and year extraction"

Fixes live on branch `office/d57c2935/integration` (commits b785912, c3fc2e5 on top of 4969e56). Not pushed; `change` is untouched.

- sqlglot/dialects/snowflake.py:115 | high | orchestrator (found while probing), executor confirmed | Snowflake ISOYEAR->YEAROFWEEKISO mapping was never applied: Snowflake's Extract transform used `map_date_part` directly and bypassed `extract_date_part`, so BigQuery ISOYEAR emitted `DATE_PART(ISOYEAR, d)`. Fixed: Snowflake now has `extract_sql` using `extract_date_part` (b785912), ISODOW->DAYOFWEEKISO added.
- sqlglot/generators/postgres.py:508, presto.py:530, mysql.py:689 | high | reviewer (claude-sonnet-5-5, round 1, F1) | Postgres/Presto/MySQL emitted invalid `EXTRACT(ISOWEEK ...)`/ISOYEAR/ISODOW. Fixed: per-dialect EXTRACT_DATE_PART_MAPPING for Postgres/Presto, MySQL WEEK(d,3)/YEARWEEK(d,3) DIV 100/WEEKDAY+1 emulation, Postgres extract_sql uses `extract_date_part` (c3fc2e5); tests added.
- sqlglot/dialects/snowflake.py:115, sqlglot/generators/snowflake.py:631 | high | reviewer (round 1, F2) | ISODOW unmapped outside Spark (Snowflake emitted nonexistent ISODOW part; Presto/MySQL/T-SQL unhandled). Fixed: Snowflake DAYOFWEEKISO, Presto DOW, MySQL WEEKDAY()+1, T-SQL template emulation, BigQuery DAYOFWEEKISO->DayOfWeekIso; tests added.
- sqlglot/dialects/spark.py:25, postgres.py, presto.py | medium | reviewer (round 1, F3) | Snowflake-sourced WEEKISO/YEAROFWEEKISO/DAYOFWEEKISO spellings produced invalid parts on Spark/Postgres/Presto/MySQL. Fixed: canonical spellings added to each target mapping; round-trip tests added.
- tests/dialects/test_dialect.py:6199 | low | reviewer (round 1, F4) | Test defines a throwaway Dialect subclass that leaks into the global registry; weak empty-dict assertion. Disposition: follow-up (not fixed).
- sqlglot/generator.py:3957-3965 | low | reviewer (round 1, F5) | function-local import in `extract_date_part` per EXTRACT call. Disposition: dismissed (circular-import workaround, behaviour correct; comment on NORMALIZE_EXTRACT_DATE_PARTS updated).
- tests/dialects/test_bigquery.py:891-918 | low | reviewer (round 1, F6) | Tests did not cover postgres/presto/trino/mysql/redshift or ISODOW. Disposition: fixed in substance by the F1-F3 repairs (tests added in test_bigquery/postgres/presto/mysql/snowflake/spark/tsql/duckdb); breadth beyond that is follow-up.
- OFFICE_SELF_REVIEW.md | medium | reviewer (round 2, F7) | Self-review record not present in the composed revision. Disposition: fixed by this ledger (Office consumes the executor's file at submit).
- sqlglot/generators/tsql.py:219-224,441-451 | low | reviewer (round 2, F8) | T-SQL ISO year/weekday templates evaluate the operand more than once (non-deterministic operands like GETDATE()). Disposition: follow-up (not fixed).
- sqlglot/dialects/postgres.py:30-35 | low | reviewer (round 2, F9) | Postgres mapping inherited by Redshift; Redshift `isoyear` datepart support unverified (offline). Disposition: follow-up (not fixed).
- sqlglot/dialects/spark2.py, generators/clickhouse.py, oracle.py, doris/starrocks (MySQL emulation) | low | reviewer (round 2, F10) | ISO parts unmapped (or MySQL-style emulation unverified) for dialects outside the stated target list. Disposition: follow-up (not fixed).

Verification: full suite on the integration branch (scratch export, pure Python): 1687 passed, 26068 subtests passed. Reviewers had no Bash, so their verdicts were static reads; the full-suite run above was done by the orchestrator.

Review rounds: 2 (round 1 RECHECK with 3 blocking, round 2 APPROVED); reviewer model claude-sonnet-5-5@high, a fresh session independent of the executor but the same model as the executor.
