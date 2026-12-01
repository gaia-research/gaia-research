# Ledger
- repo/sqlglot/generators/snowflake.py:487 (old exp.Extract transform) | important | me (Sonnet 5.5) | Transform bypassed the new Generator.extract_date_part, so EXTRACT(ISOYEAR ...) to Snowflake stayed DATE_PART(ISOYEAR, d) and the new Snowflake EXTRACT_DATE_PART_MAPPING never applied. Replaced it with an extract_sql method that uses extract_date_part, and set NORMALIZE_EXTRACT_DATE_PARTS = True so the general aliases (ISOWEEK -> WEEKISO) still apply. Now emits DATE_PART(YEAROFWEEKISO, d).
- repo/tests/dialects/test_dialect.py:6184 | minor | me | Tests only covered custom ISO_WK mappings, not the real ISOWEEK/ISOYEAR cases. Added test_iso_extract_date_parts for bigquery to duckdb/spark/snowflake.
- Not fixed (judgment call): Postgres, Presto, Trino, MySQL and Redshift still pass ISOWEEK/ISOYEAR through unchanged. They have their own extract_sql overrides and I didn't check their valid part names. Full suite: 1683 passed.

Review rounds: 1 (self-review only, no separate reviewer; model: Sonnet 5.5)
