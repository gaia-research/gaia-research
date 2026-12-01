# Ledger (all found by me, Sonnet 5.5; existing tests passed with the cleanup applied, so none were caught by the suite)
- sqlglot/parser.py:1224 high, me, PIPE_SLASH/DPIPE_SLASH changed _parse_term -> _parse_unary; confirmed `|/ 4 + 5` became SQRT(4) + 5 (was SQRT(4 + 5)); reverted.
- sqlglot/parser.py:6092 high, me, removed "Unexpected comma after TOP" error; confirmed `SELECT TOP 5, 3 a` now parses silently as LIMIT 5, 3 instead of raising; reverted.
- sqlglot/generator.py:2085 high, me, set-op operand handling changed; confirmed for dialects without SET_OP_PARENTHESIZED_OPERANDS (sqlite) output went from `SELECT * FROM (...)` wrapping to bare `(SELECT ...)` parens, invalid SQL there; reverted.
- sqlglot/parser.py:5148 and :5208 medium, me, dropped dotted-part comment handling and the `_match(DOT, expression=table)` argument; confirmed comment placement changes (`FROM a . /*c*/ b` -> `a /* c */.b`); reverted.
- sqlglot/optimizer/merge_subqueries.py:758 medium, me, Between arg_key restriction; read-only suspicion, no differing input found in probes; reverted with the rest (unverified as a regression).
- sqlglot/optimizer/qualify_columns.py:796 medium, me, replaced explicit OptimizeError for non-Alias positional refs with assert_is (different exception type/message); not probed to a diff; reverted.
- sqlglot/optimizer/simplify.py:843 and :1056 medium, me, removed `node.parent = parent` fixup and the same_direction LTE/GTE preference rule; not probed to a diff; reverted (unverified as a regression).

Resolution: whole commit reverted (d65dfff); tree is identical to base 4542ed8; full suite 1704 passed. No hunk was demonstrably redundant. No regression tests were added.
Review rounds: 0 external reviewer rounds (self-review only, Sonnet 5.5); no subagent reviewer used.
