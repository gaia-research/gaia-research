- sqlglot/generators/{athena,databricks,spark,spark2,hive,presto,trino,dune,dremio,drill,druid,oracle,snowflake,teradata,exasol}.py (class headers): important; found by me (self-review); original commit set SUPPORTS_MULTI_ARG_CHR=False only for BigQuery/DuckDB/Postgres, so CHAR(72,105) still emitted invalid multi-arg CHR elsewhere. Fixed: flag added to Hive, Presto, Oracle, Snowflake, Teradata, Exasol, Dremio, Drill, Druid, TSQL (subclasses inherit); matrix verified for all dialects.
- sqlglot/generators/tsql.py:217: important; found by me; `exp.Chr: rename_func("CHAR")` bypassed chr_sql, so T-SQL/Fabric still emitted CHAR(72, 105). Fixed: lambda calling chr_sql(e, "CHAR"); now `CHAR(72) + CHAR(105)`.
- sqlglot/generator.py:6772: important; found by me; the charset (USING ...) arg was dropped when splitting into per-argument CHR calls. Fixed: charset copied onto each CHR.
- sqlglot/generator.py:6772: nit/unfixed; found by me; MySQL CHAR skips NULL args while `||` concatenation yields NULL in targets; semantic difference accepted/not addressed (CLAUDE.md forbids compile-time NULL handling).
- tests/dialects/test_mysql.py: important; found by me; the original commit had no tests. Fixed: added test_multi_arg_char covering several dialects.
- Verification: full suite 1573 passed.
Review rounds: 1 (self-review only, no separate reviewer); model Sonnet 5.5.
