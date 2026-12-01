# Review ledger

- `sqlglot/generators/mysql.py:617` | blocker | Sol (round 1) | MySQL, Spark, and Presto transforms bypassed the shared numbering adjustment; removed those transforms and added native generation methods.
- `sqlglot/parsers/postgres.py:112` | blocker | Sol (round 1) | PostgreSQL and Redshift `EXTRACT(DOW ...)` and literal `DATE_PART('dow', ...)` lost Sunday-zero semantics; normalized both parser paths.
- `sqlglot/parsers/duckdb.py:207` | blocker | Sol (rounds 1–2) | DuckDB `DATE_PART` and `DATEPART` weekday aliases bypassed normalization; mapped static aliases to `DayOfWeek`.
- `sqlglot/parsers/snowflake.py:353` | blocker | Sol (rounds 1–3) | Snowflake `EXTRACT` and `DATE_PART` aliases, including `DW`, bypassed normalization; mapped accepted weekday aliases to Sunday-zero `DayOfWeek`.
- `sqlglot/generators/sqlite.py:122` | blocker | Sol (round 1) | SQL Server, SQLite, ClickHouse, and Oracle received unsupported or session-dependent generic `DAY_OF_WEEK`; added dialect generation for Sunday-zero values.
- `sqlglot/dialects/dialect.py:2133` | blocker | Sol (rounds 1–2) | MySQL and Spark `WEEKDAY` is Monday-zero and its string argument needs date coercion; added a shared semantic builder with date coercion.
- `sqlglot/parsers/presto.py:98` | blocker | Sol (round 1) | Presto and Trino `EXTRACT(DOW ...)` was parsed as generic extract; mapped it to ISO weekday.
- `sqlglot/generators/spark2.py:237` | blocker | Sol (rounds 2–3) | ISO weekdays generated wrong values or unsupported functions in Spark, MySQL, PostgreSQL, and Redshift; added correct target generation.
- `tests/dialects/test_duckdb.py:3578` | nit | Sol (round 1) | The commit removed the `WEEKDAY` identity case without replacement; added canonicalization and cross-dialect assertions.
- `sqlglot/parsers/duckdb.py:207` | should | Sol (round 2) | A runtime `DATE_PART(dow, d)` selector was mistaken for a constant; limited normalization to static variables and literals in DuckDB and PostgreSQL.
- `sqlglot/generators/clickhouse.py:184` | blocker | Sol (round 2) | Modulo output lacked parentheses inside division for ClickHouse and SQL Server; parenthesized each complete expression.
- `tests/fixtures/optimizer/annotate_functions.sql:3489` | should | Codex | Snowflake weekday normalization changed inferred type from `INT` to `TINYINT`; updated both fixture expectations.
- `sqlglot/generators/redshift.py:23` | blocker | Codex | ISO weekday arithmetic for zero-based targets initially used a one-based `DayOfWeek` node; set `zero_based=True` in Redshift, SQL Server, Oracle, and SQLite methods.

Review rounds: 3; reviewer model: gpt-6.2-sol.
