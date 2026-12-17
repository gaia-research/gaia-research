# Review ledger — commit 5cb4219 (fix(teradata): handle overloaded TRUNC and DateTrunc transpilation)

- sqlglot/generators/teradata.py:119 — important — found by me (Sonnet 5.5) — Teradata generator only handled `exp.DateTrunc`; `TimestampTrunc` (from BigQuery TIMESTAMP_TRUNC, Postgres/DuckDB/Snowflake DATE_TRUNC) was emitted as invalid `TIMESTAMP_TRUNC(x, MONTH)`. Fixed: datetrunc_sql accepts TimestampTrunc and added `timestamptrunc_sql` delegating to it; tested.
- tests/dialects/test_teradata.py (whole commit) — important — found by me — the commit added no tests for TRUNC/DateTrunc behaviour (only an unused import). Fixed: added `test_trunc` (numeric vs date overload, format normalization, Sunday/ISO week mapping, cross-dialect read/write, unsupported unit).
- tests/dialects/test_teradata.py:1 — nit — found by me — `parse_one` import was unused in the commit; now used by the new test.
- tests/dialects/test_tsql.py:2 — nit — found by me — unrelated unused `ErrorLevel` import added; reverted.
- sqlglot/generator.py:6670 & sqlglot/dialects/dialect.py:2401 — nit/not changed — found by me — new "W"/"WW" unsupported warnings apply to every dialect using the base datetrunc_sql / weekstart_unit_to_str, not only non-Teradata targets; I judged this acceptable (those units are invalid outside Teradata/Oracle, which have their own transforms) and left it.
- sqlglot/parsers/teradata.py:45 — pre-existing/not changed — found by me — Teradata `DAY` → WeekStart(SUNDAY) generates `'WEEK'` in Oracle, which is not a valid Oracle format; Oracle generator limitation outside this commit's scope, left as is.
- Unverified: `ruff`/mypy and the mypyc build are not installed here, so lint/type checks (`make check`) were not run.

Review rounds: 1 (self-review only, no separate reviewer agent); reviewing model: Sonnet 5.5 (claude-sonnet-5-5). Full suite after fixes: 1517 passed.
