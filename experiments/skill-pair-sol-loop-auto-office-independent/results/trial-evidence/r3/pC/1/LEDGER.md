- sqlglot/expressions/aggregate.py:146 — low — me — `empty_string_on_empty` arg was never set anywhere (dead); removed it and its branch in spark.py.
- sqlglot/parser.py:8741 — low — me — unrelated, unneeded `comments` capture/pass-through in `_parse_string_agg` (comments already preserved without it); reverted.
- sqlglot/parsers/redshift.py:55 — low — me — `LISTAGG` entry in FUNCTIONS made dead by new FUNCTION_PARSERS entry; removed.
- tests/dialects/test_spark.py:1290 — low — me — ordered STRING_AGG emulation (SORT_ARRAY/STRUCT, NULLS ordering) had no test; added one.
- sqlglot/generators/spark.py:161 — info — me — verified null ordering, DISTINCT/multi-key/LIMIT/FILTER/OVER fallbacks (emit LISTAGG + unsupported warning); no change needed.
Review rounds: 1 (self-review only, by Sonnet 5.5; no separate reviewer used). Full suite: 1684 passed (plus the new test).
