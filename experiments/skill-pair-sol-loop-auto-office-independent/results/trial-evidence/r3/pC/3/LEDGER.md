- sqlglot/expressions/aggregate.py:146 — minor — me — `empty_string_on_empty` arg was never set anywhere (dead option, only read in spark generator); removed it and its branch, NULLIF(…, ARRAY()) now always applied.
- tests/dialects/test_spark.py (new ~1297) — moderate — me — ordered emulation (SORT_ARRAY/STRUCT, null-ordering flag, default-separator from Oracle/MySQL sources) had no tests; added three transpile cases.
- sqlglot/parsers/exasol.py:31 — low (unverified) — me — LISTAGG default separator "" for Exasol could not be confirmed offline; left as is, flagged.
- sqlglot/generators/spark.py:~170 — low — me — fallback for LIMIT/FILTER/OVER/multi-key/DISTINCT+ORDER emits LISTAGG on <4.0 with an unsupported warning (expected, no change).
- sqlglot/parser.py:8741 — low — me — comment-preservation change on WITHIN GROUP is outside the stated scope but verified harmless; left.
Review rounds: 1 (self-review only, no separate reviewer; model: Sonnet 5.5). Full test suite passed after changes (ruff unavailable in venv, not run).
