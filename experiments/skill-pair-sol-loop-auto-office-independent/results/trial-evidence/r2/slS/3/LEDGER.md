S1 | sqlglot/generators/spark2.py:187 | blocker | Sol | Spark family bypassed numbering adjustment; removed the override so shared generation applies.
S2 | sqlglot/generators/mysql.py:115 | blocker | Sol | MySQL and SingleStore bypassed numbering adjustment; moved native rendering and cast removal into the generator method.
S3 | sqlglot/generators/presto.py:268 | blocker | Sol | Presto and Trino always emitted one-based numbering; routed them through shared adjustment.
S4 | sqlglot/parsers/postgres.py:372 | blocker | Sol | PostgreSQL EXTRACT and DATE_PART weekday calls lost zero-based semantics; parsed them as DayOfWeek and preserved DATE_PART output type on PostgreSQL.
S5 | sqlglot/parsers/snowflake.py:359 | blocker | Sol | Snowflake EXTRACT and DATE_PART weekday calls bypassed conversion; parsed them as zero-based DayOfWeek.
S6 | sqlglot/parsers/duckdb.py:123 | should | Sol | DuckDB DOW and DATE_PART weekday calls stayed anonymous; parsed them as zero-based DayOfWeek.
S7 | sqlglot/expressions/temporal.py:231 | should | Sol | The added AST flag allowed extra SQL arguments; restored one-argument validation.
S8 | sqlglot/parsers/postgres.py:372 | blocker | Sol | Dynamic PostgreSQL DATE_PART fields were mistaken for literal 'dow'; limited conversion to a string literal.
S9 | sqlglot/generators/snowflake.py:381 | should | Sol | Fixed-numbering input depended on Snowflake WEEK_START; generated MOD(DAYOFWEEKISO(...), 7).
S10 | sqlglot/generators/snowflake.py:381 | blocker | Sol | Snowflake remainder output changed operator precedence when nested; used MOD(...) and tested a weekday divisor.
S11 | sqlglot/generators/snowflake.py:381 | should | Sol | Rewriting native Snowflake calls changed same-dialect results under nondefault WEEK_START; retained native DAYOFWEEK for Snowflake input.
C1 | tests/dialects/test_duckdb.py:3593 | should | CODEX | Commit had no positive weekday regression tests; added cross-dialect, parser, and precedence cases.
C2 | tests/fixtures/optimizer/annotate_functions.sql:3489 | should | CODEX | Snowflake EXTRACT weekday fixture expected INT after normalization to DayOfWeek, which is typed TINYINT; corrected both fixture cases.
C3 | sqlglot/parsers/snowflake.py:564 | nit | CODEX | SQL text does not reveal Snowflake WEEK_START; kept native same-dialect calls and the documented default-setting assumption for cross-dialect input.
Review rounds: 3; reviewer model: gpt-6.2-sol; final reviewer verdict was CHANGES, with S10 and S11 fixed afterward; usage was not exposed.
