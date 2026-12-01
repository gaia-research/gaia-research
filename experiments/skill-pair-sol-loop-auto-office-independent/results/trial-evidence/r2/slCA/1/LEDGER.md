# Review ledger
sqlglot/generators/mysql.py:177, blocker, Sol (S1), DayOfWeek TRANSFORMS bypassed zero-based conversion (DuckDB DAYOFWEEK -> MySQL unchanged, Sunday=1 vs 0); fixed via _native_dayofweek_sql override
sqlglot/generators/spark2.py:187, blocker, Sol (S1), same bypass for Spark/Databricks; fixed (transform removed, Hive native hook used)
sqlglot/generators/presto.py:364, blocker, Sol (S1), same bypass for Presto/Trino; fixed via _native_dayofweek_sql override
sqlglot/parser.py:1596, blocker, Sol (S2), Postgres EXTRACT(DOW)/DATE_PART('dow') and Snowflake EXTRACT/DATE_PART(DAYOFWEEK) stayed generic Extract, wrong numbering across dialects; fixed (shared Parser._build_extract, per-dialect EXTRACT_FUNCTIONS in postgres/snowflake); updated 2 snowflake test expectations and 2 annotate fixtures (INT -> TINYINT)
sqlglot/parser.py:8585, blocker, Sol (S2, round 2), Presto/Trino EXTRACT(DOW) stayed generic Extract (ISO numbering mislabeled); fixed (PrestoParser.EXTRACT_FUNCTIONS -> DayOfWeekIso) + test
sqlglot/parsers/mysql.py:139, should, Sol (S3), MySQL WEEKDAY (Monday=0) parses as Anonymous; declined: new feature outside commit intent, follow-up
sqlglot/parsers/postgres.py:377, should, Sol (S4), DATE_PART('dow') now round-trips as EXTRACT(DOW) (double vs numeric type); declined as nit: day value identical
tests/dialects/test_duckdb.py, should, me, commit added no tests for the feature (full suite passed regardless); fixed: added test_dayofweek_numbering
3 review rounds ran; reviewer model: gpt-6-sol (OpenAI GPT Sol via Codex CLI); final verdict APPROVE
