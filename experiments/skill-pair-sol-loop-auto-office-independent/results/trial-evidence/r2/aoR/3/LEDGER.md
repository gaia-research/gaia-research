# LEDGER: review of 8c1ba5a (day-of-week numbering)

Line numbers refer to commit 8c1ba5a. Fixes are on local branch `office/3bdea0e4/integration` (5 commits on top of 8c1ba5a, 20 files, +463/-13); not merged into `change`, not pushed.

- sqlglot/generators/mysql.py:177, high, executor (Sonnet 5.5): `exp.DayOfWeek` stayed in TRANSFORMS, so it bypassed the new `dayofweek_sql` and ignored `zero_based`. Fixed: TRANSFORMS entry removed, `_native_dayofweek_sql` added, with tests.
- sqlglot/generators/presto.py:364, high, executor: same bypass, and Presto hard-coded `(DAY_OF_WEEK % 7) + 1`. Fixed: now `DAYOFWEEK_ZERO_BASED` plus `_native_dayofweek_sql`.
- sqlglot/generators/spark2.py:187 (also :152), high, executor: same bypass for Spark2 and its derivatives. Fixed: TRANSFORMS entry removed.
- sqlglot/generators/exasol.py:323, high, executor: `TO_CHAR(x, 'D')` depends on NLS_FIRST_DAY_OF_WEEK, and the commit declared it one-based native. Fixed: uses ISO 'ID' with `MOD 7` and is declared zero-based.
- sqlglot/generators/tsql.py (no DayOfWeek handling), high, executor: the base fallback emitted a non-existent `DAY_OF_WEEK`. Fixed: T-SQL `dayofweek_sql` / `_native_dayofweek_sql` added.
- sqlglot/parsers/postgres.py + redshift.py (missing `EXTRACT_FUNCTIONS`), medium, executor: `EXTRACT(DOW ...)` was not mapped to a zero-based DayOfWeek. Fixed.
- sqlglot/parsers/hive.py + spark2.py (missing `EXTRACT_FUNCTIONS`), medium, executor: `EXTRACT(DAYOFWEEK ...)` not mapped. Fixed.
- sqlglot/dialects/dialect.py:2129, low, executor: `build_dayofweek_zero_based` was added to the commit's shared helpers (kept); `remove_ts_or_ds_to_date` typing generalized in the commit (kept). No change needed.
- sqlglot/parsers/*.py (`EXTRACT_FUNCTIONS`, e.g. bigquery.py:192, duckdb.py:124, spark.py:56), low, executor/mypy-style: missing `t.ClassVar` annotation on the new class attribute. Fixed.
- sqlglot/generator.py:638-639, low, executor: new `DAYOFWEEK_*` flags lacked type annotations/comments (repo convention). Fixed.
- tests/dialects/test_duckdb.py (deleted identity case for `EXTRACT(WEEKDAY ...)`), medium, executor + reviewer (F2): removal was unexplained and coverage dropped. Fixed: the case is replaced by cross-dialect EXTRACT coverage (+11 lines) with the reason recorded in the commit message.
- sqlglot/dialects/tsql.py + sqlglot/parsers/tsql.py:511 (DATEPART WEEKDAY), high, reviewer codex/gpt-6-luna@high (F1, F3, F4): T-SQL `DATEPART(WEEKDAY)` depends on session `SET DATEFIRST`; it parsed to generic `Extract(DAYOFWEEK)` and transpiled wrong (e.g. unsupported `EXTRACT(DAYOFWEEK ...)` in Postgres). Fixed over 3 rounds: parses to DayOfWeek with `session_relative=True`, a `datefirst` dialect setting models any DATEFIRST value (`tests/dialects/test_tsql.py`, +114 lines), and other generators emit an `unsupported` warning when it is unspecified.
- sqlglot/generators/tsql.py:295, high, reviewer (F1): the first T-SQL fix assumed Sunday=1 only under DATEFIRST 7. Fixed: day-count from a known Sunday (`DATEDIFF`), independent of DATEFIRST; this was superseded by the parser-level modelling above.
- OFFICE_SELF_REVIEW.md (absent), medium, reviewer (F2, raised in all 6 rounds): reviewer wanted the self-review artifact in the composed revision. Not fixable: Office consumes that file on submit. Waived by the user (`office decide L-T1 waive`); this ledger is the replacement record.
- Not independently verified: engine semantics were checked by reading docs/knowledge only (offline, no database engines run). Full suite passed in the last executor run (1699 passed / 26530 subtests).

Review rounds: 6 reviewer rounds in 2 cycles (3 + 3; the 3-round cap was hit, then the user chose "continue"); reviewer: codex/gpt-6-luna@high (independent of the Claude Sonnet 5.5 executor).
