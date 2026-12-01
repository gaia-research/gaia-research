sqlglot/parsers/duckdb.py:207 | high | CODEX | DAY_OF_WEEK parsed as one-based; mapped the alias to the zero-based builder.
sqlglot/generators/spark2.py:187 | high | CODEX | Spark and inherited generators ignored zero_based; removed the overriding transform so shared conversion runs.
sqlglot/generators/mysql.py:113 | high | CODEX | MySQL ignored zero_based; routed generation through shared conversion while retaining date-wrapper removal.
sqlglot/generators/presto.py:268 | high | CODEX | Presto and Trino ignored zero_based; retained their native expression behind shared conversion.
sqlglot/parsers/postgres.py:112 | high | CODEX | EXTRACT(DOW) and DATE_PART('dow') lost zero-based semantics; parse both as zero-based DayOfWeek.
sqlglot/parsers/snowflake.py:353 | high | CODEX | EXTRACT weekday parts lost zero-based semantics; map them to zero-based DayOfWeek.
sqlglot/parsers/snowflake.py:1141 | high | CODEX | DATE_PART weekday aliases lost zero-based semantics; map them to zero-based DayOfWeek.
tests/dialects/test_duckdb.py:3593 | medium | CODEX | Commit had no regression coverage for cross-dialect numbering; added source and target cases.
tests/dialects/test_snowflake.py:2784 | low | CODEX | Existing expected SQL became stale after Snowflake extract normalization; updated both cases.
tests/fixtures/optimizer/annotate_functions.sql:3489 | low | CODEX | Existing Snowflake extract type expectations became stale; updated both to the DayOfWeek type.
Review rounds: 1; reviewer model: CODEX (GPT-6).
