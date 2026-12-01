sqlglot/generators/bigquery.py:816 | blocker | Sol (gpt-6-sol) | Spark DAYOFWEEK_ISO left unmapped for BigQuery/Postgres/Presto/Trino/Spark/T-SQL; fixed by adding the alias to the bigquery generator, postgres/presto/spark EXTRACT_DATE_PART_MAPPING, tsql unsupported set, plus a test (round 2: resolved)
sqlglot/dialects/bigquery.py:26 | nit (Sol said should) | Sol (gpt-6-sol) | YEAROFWEEK mapped to ISO year; declined: Snowflake's default week-of-year policy and Spark's YEAROFWEEK are ISO, and the mapping is keyed on target dialect so the source can't be distinguished (Sol accepted in round 2)
I found no other problems myself; the full suite passes (1683 tests).
2 review rounds ran; reviewer model: gpt-6-sol (Sol). Not pushed.
