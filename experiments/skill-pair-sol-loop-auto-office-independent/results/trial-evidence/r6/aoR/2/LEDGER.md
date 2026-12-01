# LEDGER: review of 4969e56 (ISO week/year extraction)

- sqlglot/dialects/snowflake.py:115 | high | reviewer (claude sonnet-5-5@high, r1) | ISODOW unmapped for Snowflake (DATE_PART(ISODOW) invalid); fixed: ISODOW->DAYOFWEEKISO + test
- sqlglot/dialects/presto.py:23 | high | reviewer r1 | ISODOW unhandled for Presto/Trino (invalid EXTRACT(ISODOW)); fixed: ISODOW/DOW_ISO->DOW, plus YEAROFWEEK variants + test
- sqlglot/generators/tsql.py:27 | high | reviewer r1 | ISOYEAR/ISODOW to T-SQL emitted invalid DATEPART silently; fixed: ISOWEEK->ISO_WEEK mapped, ISODOW/ISOYEAR raise unsupported + test
- sqlglot/dialects/duckdb.py:47-55 | medium | reviewer r1 | Spark DOW_ISO read into DuckDB became invalid DAYOFWEEKISO; fixed: DOW_ISO/DW_ISO/WEEKDAY_ISO/DAYOFWEEK_ISO->ISODOW
- sqlglot/dialects/postgres.py, bigquery.py | medium | reviewer r1 | reverse direction broken (YEAROFWEEK/YEAROFWEEKISO/WEEKISO unmapped for Postgres/BigQuery); fixed with EXTRACT mappings + reverse tests
- sqlglot/dialects/bigquery.py:24-28 | medium | reviewer r2 | ISODOW to BigQuery emitted invalid EXTRACT(ISODOW); fixed: BigQuery generator rewrites to MOD(EXTRACT(DAYOFWEEK ...)+5,7)+1 + test
- OFFICE_SELF_REVIEW.md | medium | reviewer r1-r3 | executor's defect-list deliverable not committed on branch; NOT fixed; waived by user at the round cap (process artifact, not code); this ledger records the defects instead
- commit 4969e56 message | low | reviewer r1 | missing [CLAUDE] tag required by repo guidelines; not amended (original commit left intact); follow-up commits carry the tag
- tests/dialects/test_spark.py:29-41 | low | reviewer r1-r3 | redundant DuckDB-read loop test duplicating coverage; dismissed (harmless)
- sqlglot/generator.py:3956-3964 | low | reviewer r1 | function-local import per EXTRACT, and Postgres date_part=True path bypasses mapping; follow-up (pre-existing pattern)
- sqlglot/parsers/presto.py:137 | low | reviewer r3 | Presto DOW read as ISO but base mapping to DAYOFWEEK is Sunday-based when written to DuckDB/Snowflake; pre-existing, follow-up
- lossy round trip ISOWEEK->WEEK via Spark/Postgres/DuckDB back to BigQuery | low | reviewer r2 | semantic loss inherent to target dialects; documented here, not fixed

3 review rounds ran (convergence review, independent fresh sessions; reviewer model claude sonnet-5-5@high); round 3 stayed RECHECK on the missing self-review file and was waived by the user. Orchestrator re-ran full suite on the fixed branch: 1683 passed.
