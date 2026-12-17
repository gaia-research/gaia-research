# Review ledger

S1 | sqlglot/generator.py:3961 | blocker | Sol and Codex | MySQL, Spark, and Presto bypassed zero-based offsets; routed their generation through the shared method or a native hook.
S2 | sqlglot/parsers/postgres.py:112 | blocker | Sol and Codex | PostgreSQL EXTRACT(DOW) and DATE_PART('dow') lost their numbering; normalized both to zero-based DayOfWeek.
S3 | sqlglot/generators/tsql.py:145 | should | Sol | BigQuery weekday extraction generated invalid T-SQL; restored DATEPART(WEEKDAY) generation.
S4 | sqlglot/parsers/snowflake.py:353 | should | Sol | Snowflake EXTRACT and DATE_PART weekday forms bypassed numbering; normalized them to zero-based DayOfWeek.
S5 | sqlglot/dialects/dialect.py:2447 | nit | Sol | Kept the generic callback annotation change because the MySQL fix now passes Generator.dayofweek_sql to this helper.
S6 | tests/dialects/test_duckdb.py:3580 | nit | Sol | The commit removed an identity test without offset coverage; added cross-dialect weekday assertions.
S7 | sqlglot/parsers/postgres.py:372 | should | Sol | Normalization changed DATE_PART('dow') to EXTRACT and its server return type; preserved the DATE_PART form in PostgreSQL output.
S8 | sqlglot/parsers/duckdb.py:204 | should | Sol | DuckDB DATE_PART('dow') remained anonymous and lost the offset; mapped weekday parts while preserving other DATE_PART calls.
S9 | sqlglot/parsers/snowflake.py:353 | nit | Sol | EXTRACT(DW) missed the weekday alias; added it to the mapping.
S10 | sqlglot/typing/postgres.py:21 | should | Sol | Normalized PostgreSQL weekdays lost EXTRACT and DATE_PART result types; reused the existing version-aware extraction type rule and added versioned tests.
S11 | tests/fixtures/optimizer/annotate_functions.sql:3489 | should | Codex (test failure) | Two Snowflake EXTRACT fixtures expected INT after normalization to DayOfWeek; updated them to the existing DayOfWeek TINYINT inference.
S12 | sqlglot/generators/mysql.py:113 | should | Codex | Routing MySQL through the shared generator emitted DAY_OF_WEEK instead of its native DAYOFWEEK spelling; set the native function name.
Review rounds: 3; reviewer model: gpt-6.2-sol.
