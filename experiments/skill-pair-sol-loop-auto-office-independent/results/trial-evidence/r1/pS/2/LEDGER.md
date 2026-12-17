sqlglot/generator.py:2085 | high | CODEX | SQLite set operands could emit unsupported parenthesized SQL; restored the subquery wrapper and added a regression test.
sqlglot/optimizer/qualify_columns.py:800 | low | CODEX | An unresolved positional reference raised AssertionError instead of OptimizeError; restored the explicit validation.
sqlglot/optimizer/simplify.py:845 | medium | CODEX | Unwrapping parentheses left the next rewrite with a stale parent pointer; restored the parent reset.
sqlglot/optimizer/simplify.py:1059 | medium | CODEX | Equal-bound strict and inclusive comparisons could choose the wrong operator depending on operand order; restored the tie rule.
sqlglot/parser.py:1225 | high | CODEX | PostgreSQL root operators lost their arithmetic precedence; restored term parsing and added regression cases.
sqlglot/parser.py:5149 | low | CODEX | Fast table parsing dropped comments after a dot; restored comment collection and added a regression case.
sqlglot/parser.py:5212 | low | CODEX | General table parsing dropped comments attached to dotted names; restored comment attachment and added a regression case.
sqlglot/parser.py:6097 | medium | CODEX | T-SQL TOP accepted a comma offset form as LIMIT; restored the parse error and added a regression test.
1 review round; model: CODEX (GPT-6).
