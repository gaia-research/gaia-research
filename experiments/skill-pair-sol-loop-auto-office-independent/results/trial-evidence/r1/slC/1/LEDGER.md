sqlglot/parser.py:1224 | blocker | me (own probe, old-vs-new diff) | `|/ 4 + 5` now parses as SQRT(4)+5 (was SQRT(4+5), Postgres precedence); reverted to _parse_term
sqlglot/parser.py:5148 | should | me | table-part comments after dot moved (`t /* y */.u` instead of `t.u /* y */`); restored the has_dot comment handling
sqlglot/parser.py:5208 | should | me | dropped `expression=` in table-name `_match(DOT)` loop, losing comment attachment; restored
sqlglot/parser.py:6092 | should | me | `SELECT TOP 1, 2` no longer raises ParseError; silently became LIMIT 1, 2; restored the error
sqlglot/generator.py:2085 | should | me | set-op operand wrapping changed: `(SELECT 1) UNION (SELECT 2)` for non-parenthesizing dialects (sqlite) now emits invalid parenthesized operands instead of `SELECT * FROM (...)`; restored
sqlglot/optimizer/simplify.py:843 | should | me (unverified, no probe diverged) | removed `node.parent = parent` after simplify_parens; no demonstrated redundancy, reverted
sqlglot/optimizer/simplify.py:1056 | should | me (unverified, no probe diverged) | removed same-direction LTE/GTE preference branch; reverted
sqlglot/optimizer/qualify_columns.py:796 | nit | me | OptimizeError for non-Alias positional ref replaced by assert_is (different exception/message); reverted
sqlglot/optimizer/merge_subqueries.py:758 | nit | me | Between key rewrite is churn, behavior-neutral at best; reverted
Process | blocker | me | no Sol route available (no T3 tools, no Sol-backed subagent configured), so the sol-loop reviewer could not run; I did not substitute a model. Full suite (1704 tests) passed both with and without the commit, so tests do not catch these regressions; no tests added.
Net: all five files restored to base (staged, uncommitted; not pushed). Review rounds: 0 Sol rounds; self-review only (Sonnet 5.5), no external reviewer.
