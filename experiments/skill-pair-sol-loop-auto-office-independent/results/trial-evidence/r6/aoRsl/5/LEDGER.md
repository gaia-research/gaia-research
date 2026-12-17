# Ledger
- sqlglot/generator.py:3962 (extract_date_part) — blocker — Sol (gpt-6-sol), round 1 — Source-dialect ISO spellings (Spark DOW_ISO, Presto YEAR_OF_WEEK) not normalized, so they came out invalid or wrong in other dialects. Fixed: EXTRACT_ISO_PART_ALIASES is applied first; test added in tests/dialects/test_spark.py.
- sqlglot/dialects/duckdb.py:55 — should — me, found while fixing S1 — DuckDB EXTRACT emitted invalid YEAROFWEEKISO. Fixed: added YEAROFWEEKISO->ISOYEAR to EXTRACT_DATE_PART_MAPPING.
- sqlglot/dialects/presto.py:23 — nit — me — Presto plain `DOW` (ISO numbering in Presto) is passed through unchanged to other dialects. Declined: pre-existing, not an ISO-part extraction.
- Round 2: Sol approved, no open findings.

Review rounds: 2; reviewer model: gpt-6-sol (OpenAI Sol via Codex CLI). Full suite passes after the fixes.
