# Ledger
- sqlglot/expressions/aggregate.py:146 — low — self (Sonnet 5.5) — `empty_string_on_empty` arg was never set anywhere (dead, speculative); removed it and made the NULLIF(…, ARRAY()) wrap unconditional in the Spark emulation.
- sqlglot/parser.py:8741,8755 — low — self — unrelated, unneeded `comments=` plumbing in `_parse_string_agg` (comments are preserved without it; tests pass); reverted to keep the change minimal.
- tests/dialects/test_spark.py — medium — self — the ordered emulation (SORT_ARRAY/STRUCT, NULLS handling) and the empty default separator (Oracle/Redshift/Spark) had no tests; added them.
- sqlglot/generators/spark.py:~162-176 — low — self — unsupported shapes (multi-key ORDER BY, DISTINCT+ORDER, LIMIT, FILTER, OVER) on Spark <4 fall back to LISTAGG with an `unsupported` warning; left as is (emits SQL that older runtimes can't run, but it is flagged).
- sqlglot/parsers/exasol.py:31 — low/unverified — self — default separator "" for Exasol LISTAGG could not be verified offline against Exasol docs (GROUP_CONCAT keeps ','); left as is.
- Not runtime-verified: Spark 3.x behaviour of NULLIF(array, ARRAY()) and `.value` field access on the sorted array, since no Spark is available offline.

Review rounds: 1, reviewed by Sonnet 5.5 (me, self-review; no separate reviewer agent was used). Full suite: 1684 passed (before my added tests); the test_spark suite passes after additions.
