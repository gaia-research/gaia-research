# Ledger
- sqlglot/parser.py:1224 — high — found by me (self-review, verified by running old vs new) — `|/` and `||/` now parse operand with `_parse_unary`; `|/ 1 + 3` became `SQRT(1) + 3` instead of `SQRT(1 + 3)`. Reverted.
- sqlglot/parser.py:6092 — medium — me (verified) — removed "Unexpected comma after TOP" error; `SELECT TOP 1, 2 a` was accepted silently. Reverted.
- sqlglot/parser.py:5148 — medium — me (verified) — dropped dotted-name comment handling; comments moved (`a /* c */.b` vs `a.b /* c */`). Reverted.
- sqlglot/parser.py:5208 — low/medium — me (code read) — `_match(DOT, expression=table)` lost, so comments after a dot are no longer attached to the table part. Reverted.
- sqlglot/generator.py:2085 — high — me (verified) — set-op operand wrapping narrowed; `(SELECT 1 LIMIT 1) UNION (SELECT 2)` for non-parenthesized dialects emitted invalid SQL rather than `SELECT * FROM (...)`. Reverted.
- sqlglot/optimizer/qualify_columns.py:796 — medium — me (code read) — `assert_is` raises AssertionError/different error instead of OptimizeError "Cannot resolve positional reference". Reverted.
- sqlglot/optimizer/simplify.py:843 — medium — me (code read) — removed `node.parent = parent` restore after simplify_parens; later rules may see a stale Paren parent. Reverted.
- sqlglot/optimizer/simplify.py:1056 — medium — me (code read) — removed the same-bound LT/LTE (GT/GTE) preference in AND/OR range simplification. Reverted.
- sqlglot/optimizer/merge_subqueries.py:758 — low — me (code read) — Between check restricted to explicit keys; not clearly equivalent and no benefit. Reverted.
- None of these were caught by the existing test suite (1704 passed both before and after), so the "redundant" claim was untested; no new tests added since the commit is fully reverted in sqlglot/ (staged, not committed, not pushed).

Review rounds: 1 (self-review only, no subagent reviewer); model: Sonnet 5.5.
