sqlglot/generators/mysql.py:115 | High | CODEX (GPT-6) | MySQL transform bypassed weekday numbering conversion; replaced it with the native generator method while retaining date cast removal.
sqlglot/generators/spark2.py:186 | High | CODEX (GPT-6) | Spark and Spark2 transform bypassed numbering conversion; removed it so the shared generator handles both.
sqlglot/generators/presto.py:268 | High | CODEX (GPT-6) | Presto and Trino transform bypassed numbering conversion; moved its ISO weekday formula into the native generator method.
sqlglot/parsers/postgres.py:112 | High | CODEX (GPT-6) | PostgreSQL and Redshift EXTRACT(DOW) lost zero-based meaning; normalized it to DayOfWeek.
sqlglot/parsers/postgres.py:372 | High | CODEX (GPT-6) | PostgreSQL and Redshift DATE_PART('dow') lost zero-based meaning and its return type; normalized it while preserving DATE_PART syntax and type.
sqlglot/parsers/snowflake.py:353 | High | CODEX (GPT-6) | Snowflake EXTRACT weekday aliases remained generic extracts; normalized them to zero-based DayOfWeek.
sqlglot/parsers/snowflake.py:1152 | High | CODEX (GPT-6) | Snowflake DATE_PART weekday aliases remained generic extracts; normalized them to zero-based DayOfWeek.
sqlglot/parsers/duckdb.py:123 | High | CODEX (GPT-6) | DuckDB DATE_PART('dow'/'weekday') stayed generic and lost numbering across dialects; added a focused parser builder.
sqlglot/generators/snowflake.py:380 | High | CODEX (GPT-6) | Generated DAYOFWEEK depended on Snowflake WEEK_START; now uses stable DAYOFWEEKISO modulo 7.
sqlglot/typing/snowflake.py:19 | Medium | CODEX (GPT-6) | Normalizing Snowflake EXTRACT changed inferred INT to TINYINT; retained source form and restored its return type.
sqlglot/typing/postgres.py:19 | Medium | CODEX (GPT-6) | Normalizing PostgreSQL and Redshift weekday extracts changed inferred return types; added source-aware type rules for both dialects.
sqlglot/dialects/dialect.py:2448 | Low | CODEX (GPT-6) | Commit included an unrelated type annotation change; reverted it to keep scope focused.
tests/dialects/test_duckdb.py:3593 | Medium | CODEX (GPT-6) | Commit lacked cross-dialect numbering tests; added zero-based and one-based conversion, extract, and date part cases.
tests/dialects/test_snowflake.py:1348 | Low | CODEX (GPT-6) | Existing Snowflake SQL expectations became stale after canonical, session-independent generation; updated them.
Review rounds: 2; reviewer model: CODEX (GPT-6).
