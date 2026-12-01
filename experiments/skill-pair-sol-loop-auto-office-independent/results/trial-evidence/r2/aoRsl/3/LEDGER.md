# Ledger
- sqlglot/parsers/presto.py:136 — blocker — Sol (GPT Sol) — Presto/Trino EXTRACT(DOW/DAY_OF_WEEK FROM x) (ISO numbering) left as plain Extract, wrong in other dialects; FIXED via EXTRACT_FUNCTIONS -> DayOfWeekIso.
- sqlglot/parsers/postgres.py:372 — blocker — Sol — DATE_PART('dow', x) (Postgres/Redshift) bypassed zero-based DayOfWeek; FIXED in _parse_date_part, test added (tests/dialects/test_duckdb.py).
- sqlglot/parsers/postgres.py:377 — should — Sol (round 2) — my fix would also rewrite PGDATE_PART(dow, x) where dow is a column; FIXED by restricting to exp.Var.
- sqlglot/parsers/snowflake.py:1139 — blocker — Sol — Snowflake EXTRACT(DAYOFWEEK FROM x)/DATE_PART('dow',x) remain Extract, so BigQuery gets unadjusted numbering; OPEN, not fixed: converting to DayOfWeek broke existing Snowflake roundtrip and annotate_types tests; left as follow-up for the user to decide.
- sqlglot/parsers/redshift.py:89 — nit — Sol — Redshift EXTRACT(WEEKDAY) not normalised; DECLINED (semantics unverified offline).
- sqlglot/generators/snowflake.py:379 — should/nit — Sol — zero-based assumption holds only for default WEEK_START=0; DECLINED (documented default, session setting out of scope).
- Pre-review: full test suite passed (1699) on the original commit; 1700 after fixes.

Review rounds: 2 (budget 3, stopped with Snowflake item disputed/open); reviewer: GPT Sol (gpt-6-sol via Codex CLI).
