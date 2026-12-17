# Review ledger

- tests/dialects/test_teradata.py:1 — low — found by me — `parse_one` import added but unused (lint F401), and the commit added no tests for TRUNC/DateTrunc; added `test_trunc` (identity, cross-dialect, unsupported cases), which now uses `parse_one`.
- tests/dialects/test_tsql.py:2 — low — found by me — `ErrorLevel` import added but unused (F401); reverted the change.
- sqlglot/generators/teradata.py:~128 — low, not fixed — found by me — plain WEEK unit (e.g. from DuckDB, Monday-based) maps to Teradata 'DAY' (Sunday-based) with no warning, since only exp.WeekStart carries the start day. Consistent with sqlglot's existing WEEK handling, so left as is.
- sqlglot/generator.py:6670 / sqlglot/dialects/dialect.py:2401 — info, no change — found by me — 'W'/'WW' unsupported-unit warning duplicated in base datetrunc_sql and weekstart_unit_to_str. Behaves as intended; dialects with their own datetrunc_sql (duckdb, bigquery, clickhouse) don't warn. Left as is.
- sqlglot/dialects/teradata.py:12 — info, no change — found by me — WEEK_OFFSET = -1 verified consistent with Sunday-start 'DAY' format; full suite passes.

Verification: full suite after my edits: 1517 passed, 0 failed. ruff/mypy are not installed in the test venv, so lint was checked by hand only.

Review rounds: 1 (self-review only, no reviewer subagents); model: Sonnet 5.5 (claude-sonnet-5-5).
