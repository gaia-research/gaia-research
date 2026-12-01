# LEDGER — review of 4969e56 (ISO week/year EXTRACT)
- sqlglot/dialects/snowflake.py:115 | high | orchestrator (probe) | EXTRACT_DATE_PART_MAPPING ISOYEAR->YEAROFWEEKISO was dead (Snowflake EXTRACT lambda bypassed it; output DATE_PART(ISOYEAR,d)); fixed by executor: SnowflakeGenerator routes via extract_date_part + NORMALIZE_EXTRACT_DATE_PARTS=True. Verified output YEAROFWEEKISO.
- tests/dialects/test_dialect.py:6184 | medium | orchestrator, reviewer F1 | test_custom_extract_date_parts only exercised DATE_PART_MAPPING, never the new mapping; fixed: overrides EXTRACT_DATE_PART_MAPPING, tests precedence/fallback; new test_extract_iso_week_and_year covers ISOWEEK/ISOYEAR/ISODOW across dialects.
- sqlglot/dialects/postgres.py:19, presto.py:27, hive.py:24 | medium | orchestrator | ISOWEEK/ISOYEAR emitted verbatim (invalid) for Postgres/Redshift/Presto/Trino/Athena/Hive; fixed with EXTRACT_DATE_PART_MAPPING entries (WEEK, YEAR_OF_WEEK).
- sqlglot/generators/mysql.py:694, clickhouse.py:629, tsql.py:29 | medium | orchestrator | ISOWEEK invalid in MySQL/ClickHouse/T-SQL; fixed (WEEKOFYEAR, toISOWeek, ISO_WEEK; ClickHouse ISOYEAR toISOYear).
- sqlglot/dialects/snowflake.py:115, presto.py:27 | medium | reviewer F2 (round 1) | ISODOW unmapped for Snowflake/Presto/Trino (invalid part names); fixed (DAYOFWEEKISO, DAY_OF_WEEK), tests added.
- sqlglot/generators/mysql.py:694 | low | reviewer F3 (round 2) | MySQL ISOYEAR (needs YEARWEEK(d,3) DIV 100), and Hive/Redshift/T-SQL ISOYEAR (+ISODOW on MySQL/Hive/T-SQL) still emitted verbatim, no unsupported() warning; NOT fixed — dispositioned follow-up.
- sqlglot/generators/mysql.py:690-695 | low | reviewer F4 | inconsistent unit.lower()/unit.upper(); dismissed (expression.name is always str; style only).
- sqlglot/dialects/dialect.py:1102 | low | reviewer F5 | ClassVar annotation dropped on EXTRACT_DATE_PART_MAPPING; dismissed (harmless typing nit).
- OFFICE_SELF_REVIEW.md | low | reviewer F6 | file not found by reviewer (consumed at submit); dismissed, defects listed here.
- Verification: full suite on integration branch office/fe7e1180/integration: 1683 passed (run by orchestrator; reviewer read code only).
2 review rounds ran (round 1 RECHECK, round 2 APPROVED); reviewer model: claude-sonnet-5-5@high (independent fresh session; same model as executor, not codex as previewed).
