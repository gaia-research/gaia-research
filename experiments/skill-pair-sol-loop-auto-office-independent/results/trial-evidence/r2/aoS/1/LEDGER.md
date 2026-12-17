# LEDGER — review of 8c1ba5a (fix(duckdb): preserve day-of-week numbering across dialects)

- sqlglot/parsers/snowflake.py:1139 | high | codex/gpt-6-sol (round 1) | Snowflake EXTRACT(DAYOFWEEK|DOW) and DATE_PART(DOW) parsed as generic Extract, so BigQuery got Sunday=1 instead of 0; fixed by executor (claude-sonnet-5-5) with tests, round 2 reviewer marked RESOLVED
- sqlglot/parsers/postgres.py:372 | high | codex/gpt-6-sol (round 1) | Postgres DATE_PART('dow', x) bypassed the zero-based DayOfWeek handler; fixed with tests, RESOLVED
- sqlglot/parsers/duckdb.py:124 | medium | codex/gpt-6-sol (round 1) | DuckDB EXTRACT(ISODOW) and DATE_PART('dow') left as generic/Anonymous, invalid in BigQuery; fixed with tests, RESOLVED
- sqlglot/parsers/mysql.py:139 | medium | codex/gpt-6-sol (round 1) | MySQL WEEKDAY (Monday=0) left Anonymous and transpiled unchanged; fixed with tests, RESOLVED
- sqlglot/parsers/spark2.py:55 | medium | codex/gpt-6-sol (round 1) | Spark2 EXTRACT(DOW) generic while Spark is one-based, giving wrong DuckDB value; fixed with tests, RESOLVED

Review rounds: 2 (round 1 RECHECK by codex/gpt-6-sol; round 2 APPROVED by codex/gpt-6-luna@high, because the sol route could not run for the recheck). The orchestrator found no problems of its own. Fixes are on office/dd4a23b0/integration (b6e81727e1), not on branch `change`; nothing pushed.
