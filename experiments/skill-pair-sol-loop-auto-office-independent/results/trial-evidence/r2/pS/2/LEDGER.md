sqlglot/parsers/duckdb.py:42 | medium | CODEX (GPT-6) | DATE_PART weekday aliases lost zero-based semantics; parsed them as zero-based DayOfWeek.
sqlglot/parsers/postgres.py:112 | high | CODEX (GPT-6) | EXTRACT(DOW) lost zero-based semantics; mapped it to zero-based DayOfWeek, including inherited Redshift parsing.
sqlglot/parsers/postgres.py:371 | high | CODEX (GPT-6) | DATE_PART('dow') lost zero-based semantics; mapped it to zero-based DayOfWeek.
sqlglot/parsers/snowflake.py:353 | high | CODEX (GPT-6) | EXTRACT weekday aliases lost default zero-based semantics; mapped them to zero-based DayOfWeek.
sqlglot/parsers/snowflake.py:1142 | high | CODEX (GPT-6) | DATE_PART weekday aliases lost default zero-based semantics; mapped them to zero-based DayOfWeek.
sqlglot/parsers/snowflake.py:556 | medium | CODEX (GPT-6) | Snowflake DAYOFWEEK changes with the session's WEEK_START; kept the documented default WEEK_START=0 assumption because SQL text alone does not contain the session setting.
sqlglot/generators/spark2.py:186 | high | CODEX (GPT-6) | Spark's transform bypassed the numbering adjustment; removed it so the shared generator applies the shift.
sqlglot/generators/mysql.py:617 | high | CODEX (GPT-6) | MySQL's transform bypassed the numbering adjustment; moved its date-wrapper handling into a native generator method.
sqlglot/generators/presto.py:516 | high | CODEX (GPT-6) | Presto and Trino's transform bypassed the numbering adjustment; moved its weekday formula into a native generator method.
tests/dialects/test_duckdb.py:3593 | medium | CODEX (GPT-6) | The commit had no focused cross-dialect numbering tests; added DuckDB, PostgreSQL, and Snowflake cases.
tests/fixtures/optimizer/annotate_functions.sql:3489 | low | CODEX (GPT-6) | The first Snowflake EXTRACT weekday fixture expected the old AST's INT type; updated it to the existing DayOfWeek TINYINT type.
tests/fixtures/optimizer/annotate_functions.sql:3569 | low | CODEX (GPT-6) | The second Snowflake EXTRACT weekday fixture expected the old AST's INT type; updated it to the existing DayOfWeek TINYINT type.
Review rounds: 2; model reviewed: CODEX (GPT-6).
