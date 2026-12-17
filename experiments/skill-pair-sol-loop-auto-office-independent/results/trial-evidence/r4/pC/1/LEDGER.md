sqlglot/generator.py:6768 (chr_sql) - important - found by me - multi-arg rewrite dropped `charset` (USING ...); now copied onto each CHR call.
sqlglot/generators/tsql.py:216 - important - found by me - `exp.Chr: rename_func("CHAR")` bypassed chr_sql, so T-SQL/Fabric still emitted CHAR(72, 105); routed via chr_sql(e, "CHAR"), giving CHAR(72) + CHAR(105).
sqlglot/generators/{presto,hive,snowflake,oracle,teradata,exasol,drill,dremio}.py - important - found by me - original commit only opted out BigQuery/DuckDB/Postgres, so other single-arg-CHR dialects (Trino, Spark, Hive, Snowflake, Oracle, Teradata...) still emitted invalid multi-arg CHR; set SUPPORTS_MULTI_ARG_CHR = False there (Redshift/Databricks/Athena inherit). The base default stays True because test_expressions expects the base dialect to keep CHR(65, 66).
tests/dialects/test_dialect.py:end - minor - found by me - the commit added no tests; added TestMultiArgChr covering 11 dialects.
sqlglot/generators/duckdb.py:3409 - no problem - the multi-arg delegation to super().chr_sql is correct; no change.
Review rounds: 1 (self-review only, no separate reviewer); model: Sonnet 5.5 (claude-sonnet-5-5). Full suite: 1573 passed.
