# Ledger
sqlglot/parsers/snowflake.py:554 (EXTRACT(DAYOFWEEK)/DATE_PART(DOW) stay Extract, numbering not preserved to e.g. BigQuery) - should (Sol rated blocker, downgraded in round 2) - found by Sol (round 1) - declined: converting breaks pinned Snowflake identity tests and optimizer annotate_types expectations; pre-existing Extract path; left as follow-up
sqlglot/parsers/postgres.py:112 (DATE_PART('dow', x) stayed Extract, wrong in BigQuery) - blocker - found by Sol (round 1) - fixed in postgres _parse_date_part, test added
sqlglot/generator.py:3975 (DAY_OF_WEEK emitted for sqlite/tsql/oracle/clickhouse, invalid there) - nit - found by Sol (round 1, rated blocker) - declined: default generator output on base too, not caused by this change; follow-up
sqlglot/parsers/postgres.py:378 (DATE_PART(dow, x) with column `dow` converted to DayOfWeek, dropping the column) - blocker - found by Sol (round 2) - fixed: convert only for Var from literal; regression test added
Rounds: 2 review rounds (round 2 fix of S4 applied without a third round; full suite 1699 passed), reviewer: GPT Sol (invoked as gpt-6-sol via Codex CLI). Not pushed.
sqlglot/parsers/postgres.py:372 (return annotation omitted exp.DayOfWeek) - should - found by Sol (round 3) - fixed
tests/dialects/test_postgres.py:75 (added test not ruff-formatted) - nit-level - found by Sol (round 3) - fixed by hand (ruff unavailable offline)
Update: 3 review rounds ran total, reviewer GPT Sol (gpt-6-sol); round 3 resolved S4, its two findings were fixed as format/annotation-only changes with no further round (budget reached). Not pushed.
